import {
  Injectable,
  InternalServerErrorException,
  UnauthorizedException,
} from '@nestjs/common';
import { createServerClient } from '@supabase/ssr';
import { ConfigService } from '@nestjs/config';
import type { Request, Response } from 'express';
import { URL } from 'url';
import { UserService } from './infraestructure/user.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly configService: ConfigService,
    private readonly userService: UserService,
  ) {}

  async signInWithGoogle(redirectTo: string, req: Request, res: Response) {
    const supabaseUrl = this.configService.get<string>('SUPABASE_URL');
    const supabaseAnonKey = this.configService.get<string>('SUPABASE_ANON_KEY');

    if (!supabaseUrl || !supabaseAnonKey) {
      throw new InternalServerErrorException('Missing Supabase credentials.');
    }

    const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
      cookies: {
        get: (name) => {
          const cookies = req.cookies as { [key: string]: string | undefined };
          return cookies[name] ?? null;
        },
        set: (name, value, options) => {
          res.cookie(name, value, options);
        },
        remove: (name, options) => {
          res.clearCookie(name, options);
        },
      },
    });

    return supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: redirectTo,
      },
    });
  }

  async handleAuthCallback(reqUrl: string, req: Request, res: Response) {
    const supabaseUrl = this.configService.get<string>('SUPABASE_URL');
    const supabaseAnonKey = this.configService.get<string>('SUPABASE_ANON_KEY');

    if (!supabaseUrl || !supabaseAnonKey) {
      throw new InternalServerErrorException('Missing Supabase credentials.');
    }

    const url = new URL(reqUrl, `http://${req.headers.host}`);
    const code = url.searchParams.get('code');
    const next = url.searchParams.get('next') ?? '/';

    if (code) {
      const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
        cookies: {
          get: (name) => {
            const cookies = req.cookies as {
              [key: string]: string | undefined;
            };
            return cookies[name] ?? null;
          },
          set: (name, value, options) => {
            res.cookie(name, value, options);
          },
          remove: (name, options) => {
            res.clearCookie(name, options);
          },
        },
      });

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
