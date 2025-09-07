import {
  Controller,
  Get,
  Post,
  Body,
  Req,
  Res,
  InternalServerErrorException,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBody } from '@nestjs/swagger';
import type { Request, Response } from 'express';
import { AuthService } from './auth.service';
import { ConfigService } from '@nestjs/config';
import { EmailAuthDto } from './dtos/email-auth.dto';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly configService: ConfigService,
  ) {}

  @Get('login/google')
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

  @Post('email-signup')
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
  async emailSignup(@Body() emailAuthDto: EmailAuthDto) {
    try {
      await this.authService.sendMagicLink(emailAuthDto.email, 'signup');
      return { message: 'Magic link sent to your email' };
    } catch (_error) {
      throw new InternalServerErrorException('Failed to send magic link');
    }
  }

  @Post('email-signin')
  @ApiOperation({
    summary: 'Sign in with email (magic link)',
    description:
      'Sends a magic link to the provided email address for authentication',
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
  async emailSignin(@Body() emailAuthDto: EmailAuthDto) {
    try {
      await this.authService.sendMagicLink(emailAuthDto.email, 'signin');
      return { message: 'Magic link sent to your email' };
    } catch (_error) {
      throw new InternalServerErrorException('Failed to send magic link');
    }
  }
}
