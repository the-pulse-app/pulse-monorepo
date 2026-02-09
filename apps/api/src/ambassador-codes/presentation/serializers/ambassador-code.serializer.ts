import {
  AmbassadorCodeAdminDto,
  AmbassadorCodeAdminListResponseDto,
} from '@/ambassador-codes/presentation/dtos/ambassador-code-admin.dto';
import type { AmbassadorCodeWithRelations } from '@/ambassador-codes/domain/interfaces/ambassador-code.repository-interface';

export class AmbassadorCodeSerializer {
  static toAdminDto(code: AmbassadorCodeWithRelations): AmbassadorCodeAdminDto {
    return {
      id: code.id,
      code: code.code,
      discountType: code.discountType,
      discountValue: code.discountValue ?? null,
      isActive: code.isActive,
      invalidatedAt: code.invalidatedAt ?? null,
      expiresAt: code.expiresAt ?? null,
      createdAt: code.createdAt,
      activity: {
        id: code.activity.id,
        title: code.activity.title,
        organizerId: code.activity.organizerId,
      },
      ambassador: {
        id: code.ambassador.id,
        name: code.ambassador.name ?? null,
        avatar: code.ambassador.avatar ?? null,
        userId: code.ambassador.userId,
      },
      createdBy: {
        id: code.createdBy.id,
        name: code.createdBy.name ?? null,
        avatar: code.createdBy.avatar ?? null,
        userId: code.createdBy.userId,
      },
    };
  }

  static toAdminListResponse(
    codes: AmbassadorCodeWithRelations[],
  ): AmbassadorCodeAdminListResponseDto {
    return {
      codes: codes.map((code) => this.toAdminDto(code)),
    };
  }
}
