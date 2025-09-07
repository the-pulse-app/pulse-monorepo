import { Injectable, UnauthorizedException } from '@nestjs/common';
import type { Request, Response } from 'express';
import { URL } from 'url';
import { CreateUserUseCase } from '@/user/application/use-cases/create-user.use-case';
import { FindUserUseCase } from '@/user/application/use-cases/find-user.use-case';
import { SupabaseService } from '../supabase/supabase.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly createUserUseCase: CreateUserUseCase,
    private readonly findUserUseCase: FindUserUseCase,
    private readonly supabaseService: SupabaseService,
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
    const code = url.searchParams.get('code');
    const next = url.searchParams.get('next') ?? '/';

    if (code) {
      const supabase = this.supabaseService.createClient(req, res);
      const { data: sessionData, error: sessionError } =
        await supabase.auth.exchangeCodeForSession(code);

      if (sessionError) {
        throw new UnauthorizedException('Invalid authentication code.');
      }

      const { user } = sessionData.session;
      if (!user || !user.email) {
        throw new UnauthorizedException(
          'User not found in session or email missing.',
        );
      }

      let { user: existingUser } = await this.findUserUseCase.findByAuthId(
        user.id,
      );

      if (!existingUser) {
        const { user: newUser } = await this.createUserUseCase.execute({
          authId: user.id,
          userType: 'customer',
        });
        existingUser = newUser;
      }

      // For dashboard, redirect with token in URL
      if (next.includes('dashboard') || next === '/') {
        const dashboardUrl =
          process.env.DASHBOARD_URL || 'http://localhost:5173';
        return res.redirect(
          `${dashboardUrl}/auth/callback?token=${sessionData.session.access_token}`,
        );
      }

      return res.redirect(next);
    }

    return res.redirect('/auth-error');
  }

  async sendMagicLink(email: string, req: Request, res: Response) {
    // For now, we'll use Supabase's magic link functionality
    const supabase = this.supabaseService.createClient(
      {} as Request,
      {} as Response,
    );

    const dashboardUrl = process.env.DASHBOARD_URL || 'http://localhost:5173';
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

  async getProfile(req: Request, res: Response): Promise<any> {
    const supabase = this.supabaseService.createClient(req, res);
    const {
      data: { user },
    } = await supabase.auth.getUser();
    return user;
  }
}
