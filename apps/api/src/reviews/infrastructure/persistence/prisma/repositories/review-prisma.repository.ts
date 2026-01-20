import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import { Prisma } from '@prisma/client';
import {
  ReviewFilters,
  ReviewRepositoryInterface,
  ReviewWithRelations,
} from '@/reviews/domain/interfaces/review-repository.interface';

@Injectable()
export class ReviewPrismaRepository implements ReviewRepositoryInterface {
  constructor(private readonly prisma: PrismaService) {}

  save(data: Prisma.ReviewCreateInput): Promise<ReviewWithRelations> {
    return this.prisma.review.create({ data, include: { user: true } });
  }

  findById(id: string): Promise<ReviewWithRelations | null> {
    return this.prisma.review.findUnique({
      where: { id },
      include: { user: true },
    });
  }

  findWithFilters(filters: ReviewFilters): Promise<ReviewWithRelations[]> {
    const { activityId } = filters;

    return this.prisma.review.findMany({
      where: {
        ...(activityId ? { activityId } : {}),
      },
      orderBy: { createdAt: 'desc' },
      include: { user: true },
    });
  }

  findByUserAndActivity(
    userId: string,
    activityId: string,
  ): Promise<ReviewWithRelations | null> {
    return this.prisma.review.findFirst({
      where: {
        userId,
        activityId,
      },
      include: { user: true },
    });
  }
}
