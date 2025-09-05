import {
  Controller,
  Get,
  Req,
  Res,
  InternalServerErrorException,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { AuthService } from './auth.service';
import { ConfigService } from '@nestjs/config';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly configService: ConfigService,
  ) {}

  @Get('login/google')
  async signInWithGoogle(@Req() req: Request, @Res() res: Response) {
    const apiUrl = this.configService.get<string>('API_URL');
    const { data, error } = await this.authService.signInWithGoogle(
      `${apiUrl}/auth/callback`,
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
  async handleAuthCallback(@Req() req: Request, @Res() res: Response) {
    try {
      await this.authService.handleAuthCallback(req.url, req, res);
    } catch (error) {
      console.error('Error en el callback de autenticación:', error);
      return res.redirect('/auth-error');
    }
  }
}
