import {
  Controller,
  Post,
  Get,
  Delete,
  Query,
  UseGuards,
  Req,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiResponse,
} from '@nestjs/swagger';
import type { Request } from 'express';
import { MPOAuthService } from './mp-oauth.service';
import { SupabaseAuthGuard } from './guards/supabase-auth.guard';

@ApiTags('MercadoPago OAuth')
@ApiBearerAuth()
@Controller('auth/mercadopago')
export class MPOAuthController {
  constructor(private readonly mpOAuthService: MPOAuthService) {}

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
    const url = await this.mpOAuthService.generateAuthorizationUrl(user.id);
    return { url };
  }

  @Get('callback')
  @ApiOperation({ summary: 'Handle MercadoPago OAuth callback' })
  @ApiResponse({
    status: 200,
    description: 'OAuth callback handled successfully',
  })
  @ApiResponse({ status: 400, description: 'Invalid or expired OAuth state' })
  @ApiResponse({ status: 409, description: 'Account already linked' })
  async handleCallback(
    @Query() query: { code: string; state: string },
  ): Promise<{ success: boolean }> {
    await this.mpOAuthService.handleOAuthCallback(query.code, query.state);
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
    await this.mpOAuthService.revokeMPAccount(user.id);
    return { success: true };
  }
}
