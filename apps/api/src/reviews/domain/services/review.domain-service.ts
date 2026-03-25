import { Injectable } from '@nestjs/common';

@Injectable()
export class ReviewDomainService {
  validateReviewCreation(rating: number, comment: string, media: string[]) {
    if (rating < 1 || rating > 5) {
      return {
        canCreate: false,
        reason: 'La calificación tiene que estar entre 1 y 5',
      };
    }
    if (comment.trim().length < 10) {
      return {
        canCreate: false,
        reason: 'El comentario tiene que tener al menos 10 caracteres',
      };
    }
    if (media.length > 1) {
      return {
        canCreate: false,
        reason: 'Como máximo podés enviar 1 archivo multimedia',
      };
    }
    return { canCreate: true as const };
  }
}
