import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import type { Prisma } from '@prisma/client';
import {
  AmbassadorCodeFilters,
  AmbassadorCodeRepositoryInterface,
  AmbassadorCodeWithRelations,
} from '@/ambassador-codes/domain/interfaces/ambassador-code.repository-interface';

@Injectable()
export class AmbassadorCodePrismaRepository
  implements AmbassadorCodeRepositoryInterface
{
  constructor(private readonly prisma: PrismaService) {}

  create(data: Prisma.AmbassadorActivityCodeCreateInput) {
    return this.prisma.ambassadorActivityCode.create({ data });
  }

  findById(id: string): Promise<AmbassadorCodeWithRelations | null> {
    return this.prisma.ambassadorActivityCode.findUnique({
      where: { id },
      include: {
        activity: true,
        ambassador: true,
        createdBy: true,
      },
    });
  }

  findByCode(code: string): Promise<AmbassadorCodeWithRelations | null> {
    return this.prisma.ambassadorActivityCode.findUnique({
      where: { code },
      include: {
        activity: true,
        ambassador: true,
        createdBy: true,
      },
    });
  }

  findWithFilters(
    filters: AmbassadorCodeFilters,
  ): Promise<AmbassadorCodeWithRelations[]> {
    const { activityId, organizerId, ambassadorId, isActive, code } = filters;

    const where: Prisma.AmbassadorActivityCodeWhereInput = {
      ...(activityId ? { activityId } : {}),
      ...(ambassadorId ? { ambassadorId } : {}),
      ...(typeof isActive === 'boolean' ? { isActive } : {}),
      ...(code
        ? {
            code: {
              contains: code,
              mode: 'insensitive',
            },
          }
        : {}),
      ...(organizerId
        ? {
            activity: {
              organizerId,
            },
          }
        : {}),
    };

    return this.prisma.ambassadorActivityCode.findMany({
      where,
      include: {
        activity: true,
        ambassador: true,
        createdBy: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  create(
    data: Prisma.AmbassadorActivityCodeCreateInput,
  ): Promise<AmbassadorCodeWithRelations> {
    return this.prisma.ambassadorActivityCode.create({
      data,
      include: {
        activity: true,
        ambassador: true,
        createdBy: true,
      },
    });
  }

  update(id: string, data: Prisma.AmbassadorActivityCodeUpdateInput) {
    return this.prisma.ambassadorActivityCode.update({
      where: { id },
      data,
    });
  }
}
