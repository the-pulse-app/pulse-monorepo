import { Prisma } from '@prisma/client';

export type ReviewFilters = {
  activityId?: string;
};

export type ReviewWithRelations = Prisma.ReviewGetPayload<{
  include: {
    user: true;
  };
}>;

export abstract class ReviewRepositoryInterface {
  abstract save(data: Prisma.ReviewCreateInput): Promise<ReviewWithRelations>;
  abstract findById(id: string): Promise<ReviewWithRelations | null>;
  abstract findWithFilters(
    filters: ReviewFilters,
  ): Promise<ReviewWithRelations[]>;
  abstract findByUserAndActivity(
    userId: string,
    activityId: string,
  ): Promise<ReviewWithRelations | null>;
}
