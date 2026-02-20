import { Injectable } from '@nestjs/common';

@Injectable()
export class ReviewDomainService {
  validateReviewCreation(rating: number, comment: string, media: string[]) {
    if (rating < 1 || rating > 5) {
      return { canCreate: false, reason: 'Rating must be between 1 and 5' };
    }
    if (comment.trim().length < 10) {
      return {
        canCreate: false,
        reason: 'Comment must be at least 10 characters long',
      };
    }
    if (media.length > 1) {
      return { canCreate: false, reason: 'Media can contain at most 1 item' };
    }
    return { canCreate: true as const };
  }
}
