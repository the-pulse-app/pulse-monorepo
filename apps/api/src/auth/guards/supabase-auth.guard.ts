import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { SupabaseService } from '@/supabase/supabase.service';
import { User } from '@supabase/supabase-js';
import { UserProfile } from '@prisma/client';

@Injectable()
export class SupabaseAuthGuard implements CanActivate {
  constructor(private readonly supabaseService: SupabaseService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request>();
    const response = context.switchToHttp().getResponse<Response>();

    const supabase = this.supabaseService.createClient(request, response);

    // Try to get token from Authorization header first, fallback to cookies
    const authHeader = request.headers.authorization;
    const token = authHeader?.replace(/^Bearer\s+/i, '');

    try {
      const { data, error } = await supabase.auth.getUser(token);
      console.dir(data, { depth: null });

      if (error || !data?.user) {
        throw new UnauthorizedException('Invalid or missing authentication');
      }

      const user = data.user as User & {
        profiles: UserProfile[];
        profile_count: number;
        user_role: string;
      };

      (request as any).user = {
        id: user.id,
        email: user.email,
        userType: user.user_metadata.user_type,
        appUserId: user.id,
        profiles: user.profiles,
        profileCount: user.profile_count,
        userRole: user.user_role,
      };

      return true;
    } catch (error) {
      throw new UnauthorizedException('Authentication failed');
    }
  }
}
