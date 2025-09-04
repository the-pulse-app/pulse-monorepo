import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Request, Response } from 'express';
import { URL } from 'url';
import { UserService } from './infraestructure/user.service';
import { SupabaseService } from '../supabase/supabase.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly configService: ConfigService,
    private readonly userService: UserService,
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

      let existingUser = await this.userService.findUserByAuthId(user.id);

      if (!existingUser) {
        existingUser = await this.userService.createUserWithProfile(
          user.id,
          user.email,
        );
      }

      return res.redirect(next);
    }

    return res.redirect('/auth-error');
  }
}
