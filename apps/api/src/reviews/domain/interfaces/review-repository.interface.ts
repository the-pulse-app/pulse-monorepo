import { Prisma, Review } from '@prisma/client';

export type ReviewFilters = {
  activityId?: string;
};

export abstract class ReviewRepositoryInterface {
  abstract save(data: Prisma.ReviewCreateInput): Promise<Review>;
  abstract findById(id: string): Promise<Review | null>;
  abstract findWithFilters(filters: ReviewFilters): Promise<Review[]>;
  abstract findByUserAndActivity(userId: string, activityId: string): Promise<Review | null>;
}
