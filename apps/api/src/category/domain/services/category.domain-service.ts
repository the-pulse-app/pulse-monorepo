import { Injectable } from '@nestjs/common';
import { Category } from '@prisma/client';

@Injectable()
export class CategoryDomainService {
  validateCategoryCreation(existingCategory: Category | null): {
    canCreate: boolean;
    reason?: string;
  } {
    if (existingCategory) {
      return {
        canCreate: false,
        reason: 'Ya existe una categoría con ese nombre',
      };
    }
    return { canCreate: true };
  }

  validateCategoryUpdate(
    category: Category | null,
    existingCategoryWithSameName: Category | null,
    categoryId: string,
  ): {
    canUpdate: boolean;
    reason?: string;
  } {
    if (!category) {
      return { canUpdate: false, reason: 'No encontramos la categoría' };
    }

    if (
      existingCategoryWithSameName &&
      existingCategoryWithSameName.id !== categoryId
    ) {
      return {
        canUpdate: false,
        reason: 'Ya existe otra categoría con ese nombre',
      };
    }

    return { canUpdate: true };
  }

  validateCategoryDeletion(category: Category | null): {
    canDelete: boolean;
    reason?: string;
  } {
    if (!category) {
      return { canDelete: false, reason: 'No encontramos la categoría' };
    }
    return { canDelete: true };
  }
}
