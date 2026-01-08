import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import { Prisma, Review } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';
import { ReviewFilters, ReviewRepositoryInterface } from '@/reviews/domain/interfaces/review-repository.interface';


@Injectable()
export class ReviewPrismaRepository implements ReviewRepositoryInterface {
  constructor(private readonly prisma: PrismaService) {}

  save(data: Prisma.ReviewCreateInput): Promise<Review> {
    return this.prisma.review.create({
      data: { id: uuidv4(), ...data },
    });
  }

  findById(id: string): Promise<Review | null> {
    return this.prisma.review.findUnique({ where: { id } });
  }

  findWithFilters(filters: ReviewFilters): Promise<Review[]> {
    const { activityId } = filters;

    return this.prisma.review.findMany({
      where: {
        ...(activityId ? { activityId } : {}),
      },
      orderBy: { createdAt: 'desc' }, // PRD: nuevas arriba
    });
  }

  findByUserAndActivity(userId: string, activityId: string) {
   return this.prisma.review.findUnique({
     where: { userId_activityId: { userId, activityId } },
   });
}
}
