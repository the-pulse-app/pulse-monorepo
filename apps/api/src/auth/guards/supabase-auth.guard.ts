import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
  SetMetadata,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request, Response } from 'express';
import { SupabaseService } from '@/supabase/supabase.service';
import { GetUserProfilesUseCase } from '@/profile/application/use-cases/get-user-profiles.use-case';
import { UserProfile } from '@prisma/client';
import { find } from 'lodash';

export const BYPASS_AUTH_KEY = 'bypass_auth';
export const BypassAuth = (bypass: boolean = true) =>
  SetMetadata(BYPASS_AUTH_KEY, bypass);

@Injectable()
export class SupabaseAuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly supabaseService: SupabaseService,
    private readonly getUserProfilesUseCase: GetUserProfilesUseCase,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    // Check if bypass is enabled for this route
    const bypass = this.reflector.getAllAndOverride<boolean>(BYPASS_AUTH_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (bypass) return true;

    const request = context.switchToHttp().getRequest<Request>();
    const response = context.switchToHttp().getResponse<Response>();

    const supabase = this.supabaseService.createClient(request, response);

    // Try to get token from Authorization header first, fallback to cookies
    const authHeader = request.headers.authorization;
    const token = authHeader?.replace(/^Bearer\s+/i, '');

    if (!token) {
      throw new UnauthorizedException('Missing authentication token');
    }

    try {
      // Verify user with Supabase
      const { data, error } = await supabase.auth.getUser(token);

      if (error || !data?.user) {
        throw new UnauthorizedException('Invalid or missing authentication');
      }
      const user = data.user;

      // Get active user profiles from the database
      let activeProfiles: UserProfile[] = [];
      let profileInfo = {
        hasOrganizer: false,
        hasCollaborator: false,
        hasAdmin: false,
        hasCustomer: false,
        hasAmbassador: false,
        profiles: {
          organizer: null,
          collaborator: null,
          admin: null,
          customer: null,
          ambassador: null,
        },
      };

      try {
        activeProfiles = await this.getUserProfilesUseCase.execute(user.id);

        // Map profiles to boolean flags
        profileInfo = {
          hasOrganizer: activeProfiles.some((p) => p.type === 'organizer'),
          hasCollaborator: activeProfiles.some(
            (p) => p.type === 'collaborator',
          ),
          hasAdmin: activeProfiles.some((p) => p.type === 'admin'),
          hasCustomer: activeProfiles.some((p) => p.type === 'customer'),
          hasAmbassador: activeProfiles.some((p) => p.type === 'ambassador'),
          profiles: {
            organizer: find(activeProfiles, { type: 'organizer' }),
            collaborator: find(activeProfiles, { type: 'collaborator' }),
            admin: find(activeProfiles, { type: 'admin' }),
            customer: find(activeProfiles, { type: 'customer' }),
            ambassador: find(activeProfiles, { type: 'ambassador' }),
          },
        };
      } catch (profileError) {
        console.warn('Failed to fetch user profiles:', profileError);
        // Continue with empty profiles if database fetch fails
      }

      // Attach user info and JWT claims to request
      (request as Request & { user?: unknown }).user = {
        id: user.id,
        email: user.email || '',
        appUserId: user.id,
        userRoles: activeProfiles.map((p) => p.type),
        // Custom claims from JWT hook (fallback to database values)
        ...profileInfo,
        // Original user metadata
        userMetadata: user.user_metadata,
        appMetadata: user.app_metadata,
      };

      return true;
    } catch (error) {
      console.error('Authentication failed:', error);
      throw new UnauthorizedException('Authentication failed');
    }
  }
}
