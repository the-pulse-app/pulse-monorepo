import { Injectable, UnauthorizedException } from '@nestjs/common';
import type { Request, Response } from 'express';
import { URL } from 'url';
import { SupabaseService } from '../supabase/supabase.service';
import { ConfigService } from '@nestjs/config';
import { EmailOtpType } from '@supabase/supabase-js';
import { AuthUserResponseDto } from './dtos/user-profile.response.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly supabaseService: SupabaseService,
    private readonly configService: ConfigService,
  ) {}

  async signInWithGoogle(redirectTo: string, req: Request, res: Response) {
    const supabase = this.supabaseService.createClient(req, res);

    return supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: redirectTo,
      },
    });
  }

  async handleAuthCallback(reqUrl: string, req: Request, res: Response) {
    const url = new URL(reqUrl, `http://${req.headers.host}`);
    const token_hash = url.searchParams.get('token_hash');
    const type = url.searchParams.get('type') as EmailOtpType;
    // const next = url.searchParams.get('next') ?? '/';

    if (!token_hash) {
      throw new UnauthorizedException('No se recibió ningún token');
    }

    const supabase = this.supabaseService.createClient(req, res);

    const { data: sessionData, error: errorMessage } =
      await supabase.auth.verifyOtp({
        token_hash: token_hash,
        type,
      });

    if (!!errorMessage || !sessionData.session) {
      throw new UnauthorizedException(
        errorMessage || 'El token de autenticación no es válido o venció',
      );
    }

    // Parse session object into query params
    const sessionParams = new URLSearchParams();
    Object.entries(sessionData.session).forEach(([key, value]) => {
      // Only add primitive values (string, number, boolean)
      if (
        typeof value === 'string' ||
        typeof value === 'number' ||
        typeof value === 'boolean'
      ) {
        sessionParams.append(key, String(value));
      }
    });

    const dashboardUrl = this.configService.getOrThrow<string>('DASHBOARD_URL');
    return res.redirect(
      `${dashboardUrl}/auth/callback?${sessionParams.toString()}`,
    );
  }

  async sendMagicLink(email: string) {
    // For now, we'll use Supabase's magic link functionality
    const supabase = this.supabaseService.createClient(
      {} as Request,
      {} as Response,
    );

    const apiUrl = this.configService.getOrThrow<string>('API_URL');
    const redirectUrl = `${apiUrl}/auth/callback`;

    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: redirectUrl,
      },
    });

    if (error) {
      throw new Error(`No se pudo enviar el enlace mágico: ${error.message}`);
    }

    return { success: true };
  }

  async getUser(token: string) {
    const supabase = this.supabaseService.createClient(
      {} as Request,
      {} as Response,
    );
    const { data, error } = await supabase.auth.getUser(token);

    if (error || !data.user) {
      throw new Error(
        `No se pudo obtener el usuario: ${error?.message || 'No encontramos el usuario'}`,
      );
    }

    return new AuthUserResponseDto(data.user);
  }

  async deleteUser(userId: string): Promise<void> {
    const supabaseAdmin = this.supabaseService.createAdminClient();

    const { error } = await supabaseAdmin.auth.admin.deleteUser(userId);

    if (error) {
      throw new Error(`No se pudo eliminar el usuario: ${error.message}`);
    }
  }
}
