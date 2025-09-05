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
        reason: 'Category with this name already exists',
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
      return { canUpdate: false, reason: 'Category not found' };
    }

    if (
      existingCategoryWithSameName &&
      existingCategoryWithSameName.id !== categoryId
    ) {
      return {
        canUpdate: false,
        reason: 'Another category with this name already exists',
      };
    }

    return { canUpdate: true };
  }

  validateCategoryDeletion(category: Category | null): {
    canDelete: boolean;
    reason?: string;
  } {
    if (!category) {
      return { canDelete: false, reason: 'Category not found' };
    }
    return { canDelete: true };
  }
}
