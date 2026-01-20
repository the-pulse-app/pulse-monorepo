import { Review } from '@prisma/client';

export type CreateReviewResponse = {
  message: string;
  review: Review;
};
