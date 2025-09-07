import {
  Controller,
  Get,
  Post,
  Body,
  Req,
  Res,
  InternalServerErrorException,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBody,
  ApiBearerAuth,
} from '@nestjs/swagger';
import type { Request, Response } from 'express';
import { AuthService } from './auth.service';
import { ConfigService } from '@nestjs/config';
import { EmailAuthDto } from './dtos/email-auth.dto';
import { SupabaseAuthGuard } from './guards/supabase-auth.guard';
import { RequestUser } from './types/request-user.interface';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly configService: ConfigService,
  ) {}

  @Get('profile')
  @UseGuards(SupabaseAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Get user profile',
    description: 'Get the authenticated user profile information from Supabase',
  })
  @ApiResponse({
    status: 200,
    description: 'User profile retrieved successfully',
    content: {
      'application/json': {
        example: {
          id: 'auth-user-id',
          email: 'user@example.com',
          userType: 'customer',
          appUserId: 'app-user-id',
        },
      },
    },
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Invalid or missing token',
    content: {
      'application/json': {
        example: { message: 'Authentication failed', statusCode: 401 },
      },
    },
  })
  async getProfile(@Req() req: Request, @Res() res: Response): Promise<any> {
    return await this.authService.getProfile(req, res);
  }

  @Get('signin/google')
  @ApiOperation({ summary: 'Initiate Google OAuth login flow' })
  @ApiResponse({
    status: 302,
    description: 'Redirect to Google OAuth consent screen',
  })
  @ApiResponse({
    status: 500,
    description: 'Failed to initiate Google login',
  })
  async signInWithGoogle(@Req() req: Request, @Res() res: Response) {
    const apiUrl = this.configService.get<string>('API_URL');
    const dashboardUrl =
      this.configService.get<string>('DASHBOARD_URL') ||
      'http://localhost:5173';
    const { data, error } = await this.authService.signInWithGoogle(
      `${apiUrl}/auth/callback?next=${encodeURIComponent(dashboardUrl)}`,
      req,
      res,
    );

    if (error) {
      throw new InternalServerErrorException(
        'Error al iniciar el login con Google.',
      );
    }

    if (!data?.url) {
      throw new InternalServerErrorException(
        'URL de redirección no encontrada.',
      );
    }

    return res.redirect(data.url);
  }

  @Get('callback')
  @ApiOperation({ summary: 'Handle OAuth callback' })
  @ApiResponse({
    status: 302,
    description: 'Redirect to application with auth token',
  })
  @ApiResponse({
    status: 302,
    description: 'Redirect to error page on failure',
    content: {
      'text/html': {
        example: '/auth-error',
      },
    },
  })
  async handleAuthCallback(@Req() req: Request, @Res() res: Response) {
    try {
      await this.authService.handleAuthCallback(req.url, req, res);
    } catch (error) {
      console.error('Error en el callback de autenticación:', error);
      return res.redirect('/auth-error');
    }
  }

  @Post('signin/email')
  @ApiOperation({
    summary: 'Sign up with email (magic link)',
    description:
      'Sends a magic link to the provided email address for account creation',
  })
  @ApiBody({ type: EmailAuthDto })
  @ApiResponse({
    status: 200,
    description: 'Magic link sent successfully',
    content: {
      'application/json': {
        example: { message: 'Magic link sent to your email' },
      },
    },
  })
  @ApiResponse({
    status: 500,
    description: 'Failed to send magic link',
    content: {
      'application/json': {
        example: { message: 'Failed to send magic link', statusCode: 500 },
      },
    },
  })
  async emailSignIn(
    @Req() req: Request,
    @Res() res: Response,
    @Body() emailAuthDto: EmailAuthDto,
  ) {
    try {
      await this.authService.sendMagicLink(emailAuthDto.email, req, res);
      return { message: 'Magic link sent to your email' };
    } catch (error) {
      console.error('Error en el signup con email:', error);
      throw new InternalServerErrorException('Failed to send magic link');
    }
  }
}
