import {
  Injectable,
  BadRequestException,
  ConflictException,
  Inject,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { v4 as uuid } from 'uuid';
import axios from 'axios';
import type { AccountRepositoryInterface } from '@/accounts/domain/interfaces/account.repository-interface';
import type { ProfileRepositoryInterface } from '@/profile/domain/interfaces/profile.repository-interface';
import type { OrganizationRepositoryInterface } from '@/organization/domain/interfaces/organization.repository-interface';
import type { RequestUser } from './types/request-user.interface';
import type { UserProfile } from '@prisma/client';

@Injectable()
export class MPOAuthService {
  private readonly logger = new Logger(MPOAuthService.name);
  private static readonly DEFAULT_PLATFORM_RATE = 0.15;
  private static readonly DEFAULT_MARKETPLACE_RATE = 0.05;

  constructor(
    private readonly configService: ConfigService,
    @Inject('AccountRepositoryInterface')
    private readonly accountsRepository: AccountRepositoryInterface,
    @Inject('ProfileRepositoryInterface')
    private readonly profileRepository: ProfileRepositoryInterface,
    @Inject('OrganizationRepositoryInterface')
    private readonly organizationRepository: OrganizationRepositoryInterface,
  ) {}
  /**
   * Get current user's MercadoPago integration status and account info
   */
  async getPaymentSettings(user: RequestUser) {
    const { profile } = await this.resolveProfileAndOrganization(user);
    const account = await this.accountsRepository.findByUserId(profile.id);
    const platformRate = this.readRateFromConfig(
      'DEFAULT_PLATFORM_SERVICE_RATE',
      MPOAuthService.DEFAULT_PLATFORM_RATE,
    );
    const marketplaceRate = this.readRateFromConfig(
      'DEFAULT_MARKETPLACE_SERVICE_RATE',
      MPOAuthService.DEFAULT_MARKETPLACE_RATE,
    );

    return {
      userId: profile.id,
      mpIntegrationStatus: profile.mpIntegrationStatus,
      hasLinkedAccount: Boolean(account),
      platformRate,
      marketplaceRate,
      platformBps: this.rateToBps(platformRate),
      marketplaceBps: this.rateToBps(marketplaceRate),
      accountInfo: account
        ? {
            externalUserId: account.externalUserId,
            tokenExpiration: account.tokenExpiration,
            isActive: account.isActive,
          }
        : null,
    };
  }
  /**
   * Generate MercadoPago OAuth authorization URL
   */
  async generateAuthorizationUrl(user: RequestUser): Promise<string> {
    const { profile } = await this.resolveProfileAndOrganization(user);
    // Generate OAuth state token
    const state = uuid();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
    // Store state in user profile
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
    const stateWithContext = `${state}:${profile.id}`;
    return `https://auth.mercadopago.com.ar/authorization?client_id=${clientId}&response_type=code&platform_id=mp&redirect_uri=${redirectUri}&state=${stateWithContext}`;
  }
  /**
   * Handle OAuth callback and exchange code for tokens
   */
  async handleOAuthCallback(code: string, state: string): Promise<void> {
    // Parse state to extract OAuth state and user ID
    const [oauthState, profileId] = state.split(':');
    // Validate OAuth state
    const profile = await this.profileRepository.find({
      mpOauthState: oauthState,
    });
    if (
      !profile ||
      !profile.mpOauthExpiresAt ||
      profile.mpOauthExpiresAt < new Date() ||
      (profileId && profile.id !== profileId)
    ) {
      throw new BadRequestException('El estado de OAuth no es válido o venció');
    }
    const organization =
      profile.type === 'organizer'
        ? await this.organizationRepository.findByOwnerId(profile.id)
        : null;
    if (profile.type === 'organizer' && !organization) {
      throw new BadRequestException('El organizador no tiene una organización');
    }
    try {
      // Exchange code for tokens
      const tokenData = await this.exchangeCodeForTokens(code);
      const externalUserId = String(tokenData.user_id);

      const existingUserOrgAccount =
        await this.accountsRepository.findAnyByUserOrganizationAndExternalUserId(
          profile.id,
          organization?.id ?? null,
          externalUserId,
        );
      const anyAccountWithExternalUserId =
        await this.accountsRepository.findAnyByExternalUserId(externalUserId);

      const tokenExpiration = new Date(
        Date.now() + tokenData.expires_in * 1000,
      );

      if (
        anyAccountWithExternalUserId &&
        anyAccountWithExternalUserId.userId !== profile.id
      ) {
        throw new ConflictException(
          'Esta cuenta de MercadoPago ya está vinculada a otra persona usuaria',
        );
      }

      const upsertedAccount = existingUserOrgAccount
        ? await this.relinkExistingAccount({
            existingAccount: existingUserOrgAccount,
            profileId: profile.id,
            organizationId: organization?.id ?? null,
            externalUserId,
            accessToken: tokenData.access_token,
            refreshToken: tokenData.refresh_token,
            tokenExpiration,
          })
        : await this.accountsRepository.create({
            user: { connect: { id: profile.id } },
            organization: organization
              ? { connect: { id: organization.id } }
              : undefined,
            externalUserId,
            accessToken: tokenData.access_token,
            refreshToken: tokenData.refresh_token,
            tokenExpiration,
            accountType: 'mercadopago',
            isActive: true,
          });

      this.logger.log(
        existingUserOrgAccount
          ? 'MercadoPago account relinked'
          : 'MercadoPago account linked',
        {
          profileId: profile.id,
          organizationId: organization?.id ?? null,
          externalUserId,
          accountId: upsertedAccount.id,
        },
      );

      // Keep a single active MercadoPago account per organization.
      if (organization) {
        await this.accountsRepository.deactivateActiveByOrganizationId(
          organization.id,
          'mercadopago',
          upsertedAccount.id,
        );
      }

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

  private async relinkExistingAccount(params: {
    existingAccount: { id: string; userId: string };
    profileId: string;
    organizationId: string | null;
    externalUserId: string;
    accessToken: string;
    refreshToken: string;
    tokenExpiration: Date;
  }) {
    const {
      existingAccount,
      profileId,
      organizationId,
      accessToken,
      refreshToken,
      tokenExpiration,
    } = params;

    if (existingAccount.userId !== profileId) {
      throw new ConflictException(
        'Esta cuenta de MercadoPago ya está vinculada a otra persona usuaria',
      );
    }

    return this.accountsRepository.updateById(existingAccount.id, {
      accessToken,
      refreshToken,
      tokenExpiration,
      isActive: true,
      organization: organizationId
        ? { connect: { id: organizationId } }
        : { disconnect: true },
    });
  }
  /**
   * Refresh expired access tokens
   */
  async refreshAccessToken(profileId: string): Promise<void> {
    const account = await this.accountsRepository.findByUserId(profileId);
    if (!account) {
      throw new BadRequestException(
        'No encontramos una cuenta de MercadoPago para esta persona usuaria',
      );
    }
    const profile = await this.profileRepository.findById(account.userId);
    if (!profile) {
      throw new BadRequestException('No encontramos el perfil de usuario');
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
  async revokeMPAccount(user: RequestUser): Promise<void> {
    const { profile } = await this.resolveProfileAndOrganization(user);
    const account = await this.accountsRepository.findByUserId(profile.id);
    if (!account) {
      throw new BadRequestException(
        'No encontramos una cuenta de MercadoPago para esta persona usuaria',
      );
    }
    const profileRecord = await this.profileRepository.findById(profile.id);
    if (!profileRecord) {
      throw new BadRequestException('No encontramos el perfil de usuario');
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
    await this.profileRepository.update(profileRecord.id, {
      mpIntegrationStatus: 'revoked',
    });
  }

  private async resolveProfileAndOrganization(user: RequestUser): Promise<{
    profile: UserProfile;
    organizationId: string | null;
  }> {
    const profile =
      (user.profiles?.organizer as UserProfile | undefined) ||
      (user.profiles?.customer as UserProfile | undefined);

    if (!profile) {
      throw new BadRequestException('No encontramos el perfil de usuario');
    }

    if (profile.type !== 'organizer') {
      return { profile, organizationId: null };
    }

    const organization = await this.organizationRepository.findByOwnerId(
      profile.id,
    );

    if (!organization) {
      throw new BadRequestException('El organizador no tiene una organización');
    }

    return { profile, organizationId: organization.id };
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

  private readRateFromConfig(key: string, fallback: number): number {
    const raw = this.configService.get<string>(key);
    if (!raw) {
      return fallback;
    }

    const parsed = Number.parseFloat(raw);
    return Number.isFinite(parsed) ? parsed : fallback;
  }

  private rateToBps(rate: number): number {
    return Math.round(rate * 10_000);
  }
}
