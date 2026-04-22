import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import { Prisma } from '@prisma/client';
import {
  ReviewFilters,
  ReviewAggregations,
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
    const { activityId, organizerId, limit } = filters;

    return this.prisma.review.findMany({
      where: {
        ...(activityId ? { activityId } : {}),
        ...(organizerId ? { activity: { organizerId } } : {}),
      },
      orderBy: { createdAt: 'desc' },
      include: { user: true },
      ...(limit ? { take: limit } : {}),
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

  async getAggregationsByOrganizer(params: {
    organizerId?: string | null;
  }): Promise<ReviewAggregations> {
    const organizerId = params.organizerId ?? null;

    const result = await this.prisma.review.aggregate({
      where: organizerId ? { activity: { organizerId } } : undefined,
      _avg: { rating: true },
      _count: { _all: true },
    });

    return {
      averageRating: result._avg.rating ?? null,
      reviewsCount: result._count._all ?? 0,
    };
  }
}
