import { BadRequestException, Injectable } from '@nestjs/common';
import { Prisma, DiscountType, UserProfileType } from '@prisma/client';
import { PrismaService } from '@/prisma/prisma.service';
import {
  AmbassadorCodeRepositoryInterface,
  AmbassadorCodeWithRelations,
} from '@/ambassador-codes/domain/interfaces/ambassador-code.repository-interface';

type CreateAmbassadorCodePayload = {
  activityId: string;
  ambassadorEmail: string;
  code: string;
  discountType: DiscountType;
  discountValue?: number | null;
  isActive?: boolean;
  expiresAt?: string | null;
  createdByUserId: string;
  organizerId?: string;
};

@Injectable()
export class CreateAmbassadorCodeUseCase {
  constructor(
    private readonly prisma: PrismaService,
    private readonly ambassadorCodeRepository: AmbassadorCodeRepositoryInterface,
  ) {}

  async execute(
    payload: CreateAmbassadorCodePayload,
  ): Promise<AmbassadorCodeWithRelations> {
    const normalizedCode = payload.code.trim();
    if (!normalizedCode) {
      throw new BadRequestException('Code is required');
    }

    const existing = await this.ambassadorCodeRepository.findByCode(
      normalizedCode,
    );
    if (existing) {
      throw new BadRequestException('Code already exists');
    }

    const activity = await this.prisma.activity.findUnique({
      where: { id: payload.activityId },
      select: { id: true, organizerId: true },
    });

    if (!activity) {
      throw new BadRequestException('Activity not found');
    }

    if (payload.organizerId && activity.organizerId !== payload.organizerId) {
      throw new BadRequestException('Access denied');
    }

    const email = payload.ambassadorEmail.trim().toLowerCase();
    const rows = await this.prisma.$queryRaw<Array<{ id: string }>>(
      Prisma.sql`
        SELECT up.id
        FROM public.user_profiles up
        JOIN public.auth_users_view au ON up.user_id = au.id
        WHERE lower(au.email) = ${email}
          AND up."type" = CAST(${UserProfileType.ambassador} AS "UserProfileType")
        LIMIT 1
      `,
    );

    const ambassadorId = rows[0]?.id ?? null;
    if (!ambassadorId) {
      throw new BadRequestException('Ambassador not found');
    }

    const { discountType } = payload;
    const discountValue = payload.discountValue ?? null;

    if (discountType === DiscountType.none) {
      if (discountValue !== null) {
        throw new BadRequestException(
          'Discount value must be empty when type is none',
        );
      }
    } else if (discountType === DiscountType.percent) {
      if (discountValue === null) {
        throw new BadRequestException(
          'Discount value is required for percent discount',
        );
      }
      if (discountValue < 0 || discountValue > 100) {
        throw new BadRequestException(
          'Percent discount must be between 0 and 100',
        );
      }
    } else if (discountType === DiscountType.flat) {
      if (discountValue === null) {
        throw new BadRequestException(
          'Discount value is required for flat discount',
        );
      }
      if (discountValue < 0) {
        throw new BadRequestException('Flat discount must be 0 or greater');
      }
    }

    const isActive = payload.isActive ?? true;
    const invalidatedAt = isActive ? null : new Date();
    const expiresAt = payload.expiresAt ? new Date(payload.expiresAt) : null;

    if (expiresAt && Number.isNaN(expiresAt.getTime())) {
      throw new BadRequestException('Invalid expiration date');
    }

    return this.ambassadorCodeRepository.create({
      activity: { connect: { id: activity.id } },
      ambassador: { connect: { id: ambassadorId } },
      createdBy: { connect: { id: payload.createdByUserId } },
      code: normalizedCode,
      discountType,
      discountValue: discountType === DiscountType.none ? null : discountValue,
      isActive,
      invalidatedAt,
      expiresAt,
    });
  }
}
