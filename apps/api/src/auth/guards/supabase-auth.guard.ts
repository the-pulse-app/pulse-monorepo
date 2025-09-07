import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { SupabaseService } from '@/supabase/supabase.service';
import { FindUserUseCase } from '@/user/application/use-cases/find-user.use-case';

@Injectable()
export class SupabaseAuthGuard implements CanActivate {
  constructor(
    private readonly supabaseService: SupabaseService,
    private readonly findUserUseCase: FindUserUseCase,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request>();
    const response = context.switchToHttp().getResponse<Response>();

    const supabase = this.supabaseService.createClient(request, response);

    // Try to get token from Authorization header first, fallback to cookies
    const authHeader = request.headers.authorization;
    const token = authHeader?.replace(/^Bearer\s+/i, '');

    try {
      const { data, error } = await supabase.auth.getUser(token);

      if (error || !data?.user) {
        throw new UnauthorizedException('Invalid or missing authentication');
      }

      // Load the local user to get userType and other app-specific data
      const { user: appUser } = await this.findUserUseCase.findByAuthId(
        data.user.id,
      );

      if (!appUser) {
        throw new UnauthorizedException(
          'User not found in application database',
        );
      }

      // Attach user info to request for use in controllers and other guards
      (request as any).user = {
        id: data.user.id,
        email: data.user.email,
        userType: appUser.getUserType(),
        appUserId: appUser.getId().getValue(),
      };

      return true;
    } catch (error) {
      throw new UnauthorizedException('Authentication failed');
    }
  }
}
