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
import { ImpersonationService } from '@/auth/impersonation.service';
import { IMPERSONATION_TOKEN_HEADER } from '@/auth/utils/impersonation-context';

export const BYPASS_AUTH_KEY = 'bypass_auth';
export const BypassAuth = (bypass: boolean = true) =>
  SetMetadata(BYPASS_AUTH_KEY, bypass);

@Injectable()
export class SupabaseAuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly supabaseService: SupabaseService,
    private readonly getUserProfilesUseCase: GetUserProfilesUseCase,
    private readonly impersonationService: ImpersonationService,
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
      throw new UnauthorizedException('Falta el token de autenticación');
    }

    try {
      // Verify user with Supabase
      const { data, error } = await supabase.auth.getUser(token);

      if (error || !data?.user) {
        throw new UnauthorizedException(
          'La autenticación no es válida o falta',
        );
      }
      const user = data.user;

      // Get active user profiles from the database
      let actorProfiles: UserProfile[] = [];
      let actorProfileInfo = this.buildProfileInfo([]);

      try {
        actorProfiles = await this.getUserProfilesUseCase.execute(user.id);
        actorProfileInfo = this.buildProfileInfo(actorProfiles);
      } catch {
        // Continue with empty profiles if database fetch fails
      }

      // Attach user info and JWT claims to request
      const organizerProfileId =
        actorProfileInfo.profiles.organizer?.id ?? null;
      const impersonationHeader =
        request.headers[IMPERSONATION_TOKEN_HEADER] ??
        request.headers[IMPERSONATION_TOKEN_HEADER.toLowerCase()];
      const impersonationToken = Array.isArray(impersonationHeader)
        ? impersonationHeader[0]
        : impersonationHeader;

      let actorUserId = user.id;
      let effectiveUserId = user.id;
      let effectiveOrganizerId = organizerProfileId;
      let isImpersonating = false;
      let effectiveProfiles = actorProfiles;
      let effectiveProfileInfo = actorProfileInfo;

      if (impersonationToken) {
        if (!actorProfileInfo.hasAdmin) {
          throw new UnauthorizedException('Solo los admins pueden impersonar');
        }

        const impersonationPayload =
          this.impersonationService.verifyImpersonationToken(
            impersonationToken,
          );

        if (impersonationPayload.actorUserId !== user.id) {
          throw new UnauthorizedException(
            'El token de impersonación no coincide con la persona actual',
          );
        }

        actorUserId = user.id;
        effectiveUserId = impersonationPayload.organizerUserId;
        effectiveOrganizerId = impersonationPayload.organizerProfileId;
        isImpersonating = true;
        effectiveProfiles =
          await this.getUserProfilesUseCase.execute(effectiveUserId);
        effectiveProfileInfo = this.buildProfileInfo(effectiveProfiles);
      }

      (request as Request & { user?: unknown }).user = {
        id: effectiveUserId,
        email: user.email || '',
        appUserId: effectiveUserId,
        actorUserId,
        effectiveUserId,
        effectiveOrganizerId,
        isImpersonating,
        userRoles: effectiveProfiles.map((p) => p.type),
        // Custom claims from JWT hook (fallback to database values)
        ...effectiveProfileInfo,
        // Original user metadata
        userMetadata: user.user_metadata,
        appMetadata: user.app_metadata,
      };

      return true;
    } catch {
      throw new UnauthorizedException('Falló la autenticación');
    }
  }

  private buildProfileInfo(activeProfiles: UserProfile[]) {
    return {
      hasOrganizer: activeProfiles.some((p) => p.type === 'organizer'),
      hasCollaborator: activeProfiles.some((p) => p.type === 'collaborator'),
      hasAdmin: activeProfiles.some((p) => p.type === 'admin'),
      hasCustomer: activeProfiles.some((p) => p.type === 'customer'),
      hasAmbassador: activeProfiles.some((p) => p.type === 'ambassador'),
      hasEmployer: activeProfiles.some((p) => p.type === 'employer'),
      profiles: {
        organizer: find(activeProfiles, { type: 'organizer' }) ?? null,
        collaborator: find(activeProfiles, { type: 'collaborator' }) ?? null,
        admin: find(activeProfiles, { type: 'admin' }) ?? null,
        customer: find(activeProfiles, { type: 'customer' }) ?? null,
        ambassador: find(activeProfiles, { type: 'ambassador' }) ?? null,
        employer: find(activeProfiles, { type: 'employer' }) ?? null,
      },
    };
  }
}
