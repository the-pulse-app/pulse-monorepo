import {
  Controller,
  Post,
  Get,
  Delete,
  Query,
  Param,
  UseGuards,
  Req,
  Res,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiResponse,
} from '@nestjs/swagger';
import type { Request, Response } from 'express';
import { MPOAuthService } from './mp-oauth.service';
import { SupabaseAuthGuard } from './guards/supabase-auth.guard';
import { NonProductionGuard } from './guards/non-production.guard';
import { RequestUser } from './types/request-user.interface';

interface PaymentSettingsResponse {
  userId: string;
  mpIntegrationStatus: string;
  hasLinkedAccount: boolean;
  platformRate: number;
  marketplaceRate: number;
  platformBps: number;
  marketplaceBps: number;
  accountInfo: {
    externalUserId: string;
    tokenExpiration: Date;
    isActive: boolean;
  } | null;
}

@ApiTags('MercadoPago OAuth')
@ApiBearerAuth()
@Controller('auth/mercadopago')
export class MPOAuthController {
  constructor(
    private readonly mpOAuthService: MPOAuthService,
    private readonly configService: ConfigService,
  ) {}

  @Post('link')
  @UseGuards(SupabaseAuthGuard)
  @ApiOperation({ summary: 'Generate MercadoPago OAuth link for user' })
  @ApiResponse({
    status: 200,
    description: 'OAuth URL generated successfully',
    content: {
      'application/json': {
        example: { url: 'https://auth.mercadopago.com.ar/authorization?...' },
      },
    },
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 400, description: 'User profile not found' })
  async generateMPLink(@Req() req: Request): Promise<{ url: string }> {
    const user = (req as any).user;
    const url = await this.mpOAuthService.generateAuthorizationUrl(user);
    return { url };
  }

  @Get('status')
  @UseGuards(SupabaseAuthGuard)
  @ApiOperation({ summary: 'Get MercadoPago payment settings for user' })
  @ApiResponse({ status: 200, description: 'Payment settings retrieved' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getPaymentSettings(
    @Req() req: Request & { user: RequestUser },
  ): Promise<PaymentSettingsResponse> {
    return this.mpOAuthService.getPaymentSettings(req.user);
  }

  @Get('callback')
  @ApiOperation({ summary: 'Handle MercadoPago OAuth callback' })
  @ApiResponse({
    status: 302,
    description: 'Redirects to dashboard after OAuth callback',
  })
  @ApiResponse({ status: 400, description: 'Invalid or expired OAuth state' })
  @ApiResponse({ status: 409, description: 'Account already linked' })
  async handleCallback(
    @Query() query: { code: string; state: string },
    @Res() res: Response,
  ): Promise<void> {
    const dashboardUrl = this.configService.get<string>('DASHBOARD_URL') || '/';

    try {
      await this.mpOAuthService.handleOAuthCallback(query.code, query.state);
      const successUrl = new URL(dashboardUrl, 'http://localhost');
      successUrl.searchParams.set('mp_oauth', 'success');

      return res.redirect(successUrl.toString());
    } catch (error) {
      const url = new URL(dashboardUrl, 'http://localhost');
      url.searchParams.set('mp_oauth', 'error');

      if (error?.message) {
        url.searchParams.set('reason', String(error.message));
      }

      const redirectUrl =
        dashboardUrl.startsWith('http') || dashboardUrl.startsWith('/')
          ? url.toString().replace('http://localhost', '')
          : dashboardUrl;

      return res.redirect(redirectUrl);
    }
  }

  @Post('refresh/:profileId')
  @UseGuards(SupabaseAuthGuard, NonProductionGuard)
  @ApiOperation({
    summary: 'Refresh MercadoPago tokens for a profile (non-production only)',
  })
  @ApiResponse({ status: 200, description: 'Tokens refreshed successfully' })
  @ApiResponse({ status: 403, description: 'Disabled in production' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async refreshTokens(
    @Param('profileId') profileId: string,
  ): Promise<{ success: boolean }> {
    await this.mpOAuthService.refreshAccessToken(profileId);
    return { success: true };
  }

  @Delete('revoke')
  @UseGuards(SupabaseAuthGuard)
  @ApiOperation({ summary: 'Revoke MercadoPago account access for user' })
  @ApiResponse({
    status: 200,
    description: 'Account revoked successfully',
    content: {
      'application/json': {
        example: { success: true },
      },
    },
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 400, description: 'No MercadoPago account found' })
  async revokeMPAccount(@Req() req: Request): Promise<{ success: boolean }> {
    const user = (req as any).user;
    await this.mpOAuthService.revokeMPAccount(user);
    return { success: true };
  }
}
