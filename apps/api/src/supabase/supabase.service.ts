import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { createServerClient } from '@supabase/ssr';
import { SupabaseClient } from '@supabase/supabase-js';
import { ConfigService } from '@nestjs/config';
import type { Request, Response } from 'express';
import { CookieOptions } from 'express';

@Injectable()
export class SupabaseService {
  constructor(private readonly configService: ConfigService) {}

  createClient(req: Request, res: Response): SupabaseClient {
    const supabaseUrl = this.configService.get<string>('SUPABASE_URL');
    const supabaseAnonKey = this.configService.get<string>('SUPABASE_ANON_KEY');

    if (!supabaseUrl || !supabaseAnonKey) {
      throw new InternalServerErrorException(
        'Missing Supabase credentials in environment variables.',
      );
    }

    return createServerClient(supabaseUrl, supabaseAnonKey, {
      cookies: {
        get: (name: string): string | null => {
          const cookies = req.cookies as Record<string, string | undefined>;
          return cookies[name] ?? null;
        },
        set: (name: string, value: string, options: CookieOptions): void => {
          res.cookie(name, value, options);
        },
        remove: (name: string, options: CookieOptions): void => {
          res.clearCookie(name, options);
        },
      },
    });
  }
}
