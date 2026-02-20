import { Injectable, BadRequestException } from '@nestjs/common';
import { DiscountType, Prisma } from '@prisma/client';
import { AmbassadorCodeRepositoryInterface } from '@/ambassador-codes/domain/interfaces/ambassador-code.repository-interface';
import { ActivityRepositoryInterface } from '@/activity/domain/interfaces/activity.repository-interface';

interface CreateAmbassadorCodeParams {
  activityId: string;
  ambassadorId: string;
  code: string;
  discountType: DiscountType;
  discountValue?: number;
  expiresAt?: string;
  createdByUserId: string;
  organizerId?: string;
  isAdmin: boolean;
}

@Injectable()
export class CreateAmbassadorCodeUseCase {
  constructor(
    private readonly ambassadorCodeRepository: AmbassadorCodeRepositoryInterface,
    private readonly activityRepository: ActivityRepositoryInterface,
  ) {}

  async execute(params: CreateAmbassadorCodeParams) {
    const {
      activityId,
      ambassadorId,
      code,
      discountType,
      discountValue,
      expiresAt,
      createdByUserId,
      organizerId,
      isAdmin,
    } = params;

    const activity = await this.activityRepository.findById(activityId);
    if (!activity) {
      throw new BadRequestException('Activity not found');
    }

    if (!isAdmin) {
      if (!organizerId || activity.organizerId !== organizerId) {
        throw new BadRequestException('Access denied');
      }
    }

    if (discountType === DiscountType.percent) {
      const percent = discountValue ?? 0;
      if (percent < 0 || percent > 100) {
        throw new BadRequestException('Discount percent must be between 0 and 100');
      }
    }

    if (discountType === DiscountType.flat) {
      const flat = discountValue ?? 0;
      if (flat < 0) {
        throw new BadRequestException('Discount amount must be positive');
      }
    }

    const data: Prisma.AmbassadorActivityCodeCreateInput = {
      code,
      discountType,
      discountValue: discountType === DiscountType.none ? null : discountValue ?? 0,
      isActive: true,
      invalidatedAt: null,
      expiresAt: expiresAt ? new Date(expiresAt) : null,
      activity: { connect: { id: activityId } },
      ambassador: { connect: { id: ambassadorId } },
      createdBy: { connect: { id: createdByUserId } },
    };

    return this.ambassadorCodeRepository.create(data);
  }
}
