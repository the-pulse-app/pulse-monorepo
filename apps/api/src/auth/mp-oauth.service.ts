import {
  Injectable,
  BadRequestException,
  ConflictException,
  Inject,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { v4 as uuid } from 'uuid';
import axios from 'axios';
import type { AccountRepositoryInterface } from '@/accounts/domain/interfaces/account.repository-interface';
import type { ProfileRepositoryInterface } from '@/profile/domain/interfaces/profile.repository-interface';

@Injectable()
export class MPOAuthService {
  constructor(
    private readonly configService: ConfigService,
    @Inject('AccountRepositoryInterface')
    private readonly accountsRepository: AccountRepositoryInterface,
    @Inject('ProfileRepositoryInterface')
    private readonly profileRepository: ProfileRepositoryInterface,
  ) {}
  /**
   * Generate MercadoPago OAuth authorization URL
   */
  async generateAuthorizationUrl(userId: string): Promise<string> {
    // Generate OAuth state token
    const state = uuid();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
    // Store state in user profile
    const profile = await this.profileRepository.findByUserId(userId);
    if (!profile) {
      throw new BadRequestException('User profile not found');
    }
    await this.profileRepository.update(profile.id, {
      mpOauthState: state,
      mpOauthExpiresAt: expiresAt,
    });
    const clientId = this.configService.getOrThrow<string>(
      'MERCADOPAGO_CLIENT_ID',
    );
    const redirectUri = this.configService.getOrThrow<string>(
      'MERCADOPAGO_OAUTH_REDIRECT_URI',
    );
    // Build authorization URL with user context in state
    const stateWithContext = `${state}:${userId}`;
    return `https://auth.mercadopago.com.ar/authorization?client_id=${clientId}&response_type=code&platform_id=mp&redirect_uri=${redirectUri}&state=${stateWithContext}`;
  }
  /**
   * Handle OAuth callback and exchange code for tokens
   */
  async handleOAuthCallback(code: string, state: string): Promise<void> {
    // Parse state to extract OAuth state and user ID
    const [oauthState, userId] = state.split(':');
    // Validate OAuth state
    const profile = await this.profileRepository.find({
      mpOauthState: oauthState,
    });
    if (
      !profile ||
      !profile.mpOauthExpiresAt ||
      profile.mpOauthExpiresAt < new Date()
    ) {
      throw new BadRequestException('Invalid or expired OAuth state');
    }
    // Check for existing account to prevent conflicts
    const existingAccount = await this.accountsRepository.findByUserId(userId);
    if (existingAccount) {
      throw new ConflictException(
        'User already has a linked MercadoPago account',
      );
    }
    try {
      // Exchange code for tokens
      const tokenData = await this.exchangeCodeForTokens(code);
      // Validate external user ID uniqueness
      const existingExternalAccount =
        await this.accountsRepository.findByExternalUserId(tokenData.user_id);
      if (existingExternalAccount) {
        throw new ConflictException(
          'This MercadoPago account is already linked to another user',
        );
      }
      // Create account record
      await this.accountsRepository.create({
        user: {
          connect: {
            id: userId,
          },
        },
        externalUserId: tokenData.user_id,
        accessToken: tokenData.access_token,
        refreshToken: tokenData.refresh_token,
        tokenExpiration: new Date(Date.now() + tokenData.expires_in * 1000),
        accountType: 'mercadopago',
        isActive: true,
      });
      // Update user profile status
      await this.profileRepository.update(profile.id, {
        mpIntegrationStatus: 'linked',
        mpOauthState: null,
        mpOauthExpiresAt: null,
      });
    } catch (error) {
      // Update user profile status to error
      await this.profileRepository.update(profile.id, {
        mpIntegrationStatus: 'error',
        mpOauthState: null,
        mpOauthExpiresAt: null,
      });
      throw error;
    }
  }
  /**
   * Refresh expired access tokens
   */
  async refreshAccessToken(userId: string): Promise<void> {
    const account = await this.accountsRepository.findByUserId(userId);
    if (!account) {
      throw new BadRequestException('No MercadoPago account found for user');
    }
    const profile = await this.profileRepository.findByUserId(userId);
    if (!profile) {
      throw new BadRequestException('User profile not found');
    }
    try {
      const refreshData = await this.refreshTokens(account.refreshToken);
      await this.accountsRepository.updateById(account.id, {
        accessToken: refreshData.access_token,
        refreshToken: refreshData.refresh_token,
        tokenExpiration: new Date(Date.now() + refreshData.expires_in * 1000),
      });
    } catch (error) {
      // Mark account as inactive if refresh fails
      await this.accountsRepository.updateById(account.id, { isActive: false });
      await this.profileRepository.update(profile.id, {
        mpIntegrationStatus: 'error',
      });
      throw error;
    }
  }
  /**
   * Revoke MercadoPago account access
   */
  async revokeMPAccount(userId: string): Promise<void> {
    const account = await this.accountsRepository.findByUserId(userId);
    if (!account) {
      throw new BadRequestException('No MercadoPago account found for user');
    }
    const profile = await this.profileRepository.findByUserId(userId);
    if (!profile) {
      throw new BadRequestException('User profile not found');
    }
    try {
      // Revoke access on MercadoPago side
      const clientId = this.configService.getOrThrow<string>(
        'MERCADOPAGO_CLIENT_ID',
      );
      await axios.delete(
        `https://api.mercadolibre.com/users/${account.externalUserId}/applications/${clientId}`,
        {
          headers: {
            Authorization: `Bearer ${account.accessToken}`,
          },
        },
      );
    } catch (error) {
      // Log error but continue with local cleanup
      console.error('Failed to revoke MP access:', error);
    }
    // Deactivate account locally
    await this.accountsRepository.updateById(account.id, { isActive: false });
    await this.profileRepository.update(profile.id, {
      mpIntegrationStatus: 'revoked',
    });
  }
  /**
   * Exchange authorization code for access tokens
   */
  private async exchangeCodeForTokens(code: string): Promise<any> {
    const clientId = this.configService.getOrThrow<string>(
      'MERCADOPAGO_CLIENT_ID',
    );
    const clientSecret = this.configService.getOrThrow<string>(
      'MERCADOPAGO_CLIENT_SECRET',
    );
    const redirectUri = this.configService.getOrThrow<string>(
      'MERCADOPAGO_OAUTH_REDIRECT_URI',
    );
    const response = await axios.post(
      'https://api.mercadopago.com/oauth/token',
      {
        client_id: clientId,
        client_secret: clientSecret,
        code,
        redirect_uri: redirectUri,
        grant_type: 'authorization_code',
      },
    );
    return response.data;
  }
  /**
   * Refresh access tokens
   */
  private async refreshTokens(refreshToken: string): Promise<any> {
    const clientId = this.configService.getOrThrow<string>(
      'MERCADOPAGO_CLIENT_ID',
    );
    const clientSecret = this.configService.getOrThrow<string>(
      'MERCADOPAGO_CLIENT_SECRET',
    );
    const response = await axios.post(
      'https://api.mercadopago.com/oauth/token',
      {
        client_id: clientId,
        client_secret: clientSecret,
        refresh_token: refreshToken,
        grant_type: 'refresh_token',
      },
    );
    return response.data;
  }
}
