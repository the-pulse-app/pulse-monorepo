import {
  BadRequestException,
  Inject,
  Injectable,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { sign, verify } from 'jsonwebtoken';
import { UserProfileStatus, UserProfileType } from '@prisma/client';
import type { ProfileRepositoryInterface } from '@/profile/domain/interfaces/profile.repository-interface';
import type { StartImpersonationResponseDto } from './dtos/start-impersonation.dto';

const DEFAULT_IMPERSONATION_TOKEN_SECRET = 'pulse-local-impersonation-secret';

type ImpersonationTokenPayload = {
  typ: 'impersonation';
  actorUserId: string;
  organizerProfileId: string;
  organizerUserId: string;
};

@Injectable()
export class ImpersonationService {
  private readonly logger = new Logger(ImpersonationService.name);
  private readonly tokenTtlSeconds = 15 * 60;

  constructor(
    private readonly configService: ConfigService,
    @Inject('ProfileRepositoryInterface')
    private readonly profileRepository: ProfileRepositoryInterface,
  ) {}

  async startImpersonation(params: {
    actorUserId: string;
    organizerId: string;
    reason?: string;
  }): Promise<StartImpersonationResponseDto> {
    const organizerProfile = await this.profileRepository.find({
      id: params.organizerId,
      type: UserProfileType.organizer,
      status: UserProfileStatus.active,
    });

    if (!organizerProfile) {
      throw new BadRequestException(
        'No encontramos un perfil de organizador activo',
      );
    }

    if (!organizerProfile.userId) {
      throw new BadRequestException(
        'El perfil de organizador todavía no está vinculado a una cuenta',
      );
    }

    const secret = this.getImpersonationSecret();

    const tokenPayload: ImpersonationTokenPayload = {
      typ: 'impersonation',
      actorUserId: params.actorUserId,
      organizerProfileId: organizerProfile.id,
      organizerUserId: organizerProfile.userId,
    };

    const token = sign(tokenPayload, secret, {
      expiresIn: this.tokenTtlSeconds,
      issuer: 'pulse-api',
      audience: 'pulse-dashboard',
    });

    const expiresAt = new Date(Date.now() + this.tokenTtlSeconds * 1000);

    this.logger.log(
      JSON.stringify({
        event: 'impersonation_started',
        actorUserId: params.actorUserId,
        organizerProfileId: organizerProfile.id,
        organizerUserId: organizerProfile.userId,
        reason: params.reason ?? null,
        expiresAt: expiresAt.toISOString(),
      }),
    );

    return {
      token,
      expiresAt: expiresAt.toISOString(),
      organizerId: organizerProfile.id,
      effectiveUserId: organizerProfile.userId,
    };
  }

  verifyImpersonationToken(token: string) {
    const secret = this.getImpersonationSecret();

    try {
      const payload = verify(token, secret, {
        issuer: 'pulse-api',
        audience: 'pulse-dashboard',
      }) as ImpersonationTokenPayload;

      if (
        payload?.typ !== 'impersonation' ||
        !payload.actorUserId ||
        !payload.organizerProfileId ||
        !payload.organizerUserId
      ) {
        throw new UnauthorizedException(
          'El contenido del token de impersonación no es válido',
        );
      }

      return payload;
    } catch (error) {
      throw new UnauthorizedException(
        'El token de impersonación no es válido o venció',
      );
    }
  }

  private getImpersonationSecret() {
    return (
      this.configService.get<string>('IMPERSONATION_TOKEN_SECRET') ??
      DEFAULT_IMPERSONATION_TOKEN_SECRET
    );
  }
}
