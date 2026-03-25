import {
  Controller,
  Get,
  Post,
  Body,
  Req,
  Res,
  InternalServerErrorException,
  UseGuards,
  UnauthorizedException,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBody,
  ApiHeader,
  ApiBearerAuth,
} from '@nestjs/swagger';
import type { Request, Response } from 'express';
import { AuthService } from './auth.service';
import { ConfigService } from '@nestjs/config';
import { EmailAuthDto } from './dtos/email-auth.dto';
import { AuthUserResponseDto } from './dtos/user-profile.response.dto';
import { ErrorResponseDto } from './dtos/error-response.dto';
import { SupabaseAuthGuard } from './guards/supabase-auth.guard';
import { RolesGuard } from './guards/roles.guard';
import { Roles } from './decorators/roles.decorator';
import { UserProfileType } from '@prisma/client';
import { CurrentUser } from './decorators/current-user.decorator';
import type { RequestUser } from './types/request-user.interface';
import {
  StartImpersonationRequestDto,
  StartImpersonationResponseDto,
} from './dtos/start-impersonation.dto';
import { ImpersonationService } from './impersonation.service';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly configService: ConfigService,
    private readonly impersonationService: ImpersonationService,
  ) {}

  // @Get('signin/google')
  // @ApiOperation({ summary: 'Initiate Google OAuth login flow' })
  // @ApiResponse({
  //   status: 302,
  //   description: 'Redirect to Google OAuth consent screen',
  // })
  // @ApiResponse({
  //   status: 500,
  //   description: 'Failed to initiate Google login',
  // })
  // async signInWithGoogle(@Req() req: Request, @Res() res: Response) {
  //   const apiUrl = this.configService.get<string>('API_URL');
  //   const dashboardUrl =
  //     this.configService.get<string>('DASHBOARD_URL') ||
  //     'http://localhost:5173';

  //   const { data, error } = await this.authService.signInWithGoogle(
  //     `${apiUrl}/auth/callback?next=${encodeURIComponent(dashboardUrl)}`,
  //     req,
  //     res,
  //   );

  //   if (error) {
  //     throw new InternalServerErrorException(
  //       'Error al iniciar el login con Google.',
  //     );
  //   }

  //   if (!data?.url) {
  //     throw new InternalServerErrorException(
  //       'URL de redirección no encontrada.',
  //     );
  //   }

  //   return res.redirect(data.url);
  // }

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
      const errorDescription = encodeURIComponent(
        error.message || 'Invalid authentication code.',
      );
      const dashboardUrl =
        this.configService.getOrThrow<string>('DASHBOARD_URL');

      return res.redirect(
        dashboardUrl +
          `/auth/callback?error_description=${errorDescription}&error=INVALID_TOKEN`,
      );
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
  async emailSignIn(@Body() emailAuthDto: EmailAuthDto) {
    try {
      await this.authService.sendMagicLink(emailAuthDto.email);
      return { message: 'Te enviamos el enlace mágico a tu email' };
    } catch (error) {
      throw new InternalServerErrorException(
        'No se pudo enviar el enlace mágico',
      );
    }
  }

  @Get('user')
  @ApiOperation({
    summary: 'Get authenticated user profile',
    description:
      'Retrieves the profile information of the currently authenticated user',
  })
  @ApiResponse({
    status: 200,
    description: 'User profile retrieved successfully',
    type: AuthUserResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - User is not authenticated',
    type: ErrorResponseDto,
  })
  @ApiResponse({
    status: 404,
    description: 'Not Found - User profile does not exist',
    type: ErrorResponseDto,
  })
  @ApiResponse({
    status: 500,
    description: 'Internal server error',
    type: ErrorResponseDto,
  })
  @ApiHeader({
    name: 'Authorization',
    description: 'Bearer token for authentication',
    required: true,
    schema: { type: 'string', example: 'Bearer eyJhbGciOiJIUzI1NiIs...' },
  })
  @UseGuards(SupabaseAuthGuard)
  async getUser(@Req() req: Request, @Res() res: Response) {
    try {
      const token = req.headers.authorization?.split(' ')[1];
      if (!token) {
        return res.status(401).json({
          message: 'Unauthorized',
          error: 'Unauthorized',
          statusCode: 401,
        });
      }
      const user = await this.authService.getUser(token);
      return res.json(user);
    } catch (error) {
      const statusCode = error instanceof UnauthorizedException ? 401 : 500;
      const errorMessage =
        error instanceof Error ? error.message : 'Failed to get user';
      return res.status(statusCode).json({
        message: errorMessage,
        error: statusCode === 401 ? 'Unauthorized' : 'Internal Server Error',
        statusCode,
      });
    }
  }

  @Post('impersonation/start')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Start admin impersonation session' })
  @ApiBody({ type: StartImpersonationRequestDto })
  @ApiResponse({
    status: 201,
    description: 'Impersonation token issued',
    type: StartImpersonationResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Organizer profile is invalid',
    type: ErrorResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized',
    type: ErrorResponseDto,
  })
  @UseGuards(SupabaseAuthGuard, RolesGuard)
  @Roles(UserProfileType.admin)
  async startImpersonation(
    @Body() body: StartImpersonationRequestDto,
    @CurrentUser() user: RequestUser,
  ): Promise<StartImpersonationResponseDto> {
    return this.impersonationService.startImpersonation({
      actorUserId: user.id,
      organizerId: body.organizerId,
      reason: body.reason,
    });
  }
}
