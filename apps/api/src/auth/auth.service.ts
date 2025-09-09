import { Injectable, UnauthorizedException } from '@nestjs/common';
import type { Request, Response } from 'express';
import { URL } from 'url';
import { SupabaseService } from '../supabase/supabase.service';
import { FindProfileUseCase } from '@/profile/application/use-cases/find-profile.use-case';

@Injectable()
export class AuthService {
  constructor(
    private readonly supabaseService: SupabaseService,
    private readonly findProfileUseCase: FindProfileUseCase,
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
    console.log('🚀 ~ AuthService ~ handleAuthCallback ~ url:', url);
    const code = url.searchParams.get('code');
    // const next = url.searchParams.get('next') ?? '/';

    if (!code) {
      throw new UnauthorizedException('No token provided.');
    }

    const supabase = this.supabaseService.createClient(req, res);
    const { data: sessionData, error: errorMessage } =
      await supabase.auth.verifyOtp({
        type: 'magiclink',
        token_hash: code,
      });

    if (!!errorMessage || !sessionData.session) {
      throw new UnauthorizedException(
        errorMessage || 'Invalid authentication code.',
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

    const dashboardUrl = process.env.DASHBOARD_URL || 'http://localhost:5173';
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

    const dashboardUrl = process.env.APP_URL || 'http://localhost:3000';
    const redirectUrl = `${dashboardUrl}/auth/callback`;

    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: redirectUrl,
      },
    });

    if (error) {
      throw new Error(`Failed to send magic link: ${error.message}`);
    }

    // If this is a signup and user doesn't exist, they'll be created automatically
    // when they click the magic link and go through the callback
    return { success: true };
  }
}
