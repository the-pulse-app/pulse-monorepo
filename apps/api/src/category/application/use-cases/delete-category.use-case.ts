import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { CategoryDomainService } from '../../domain/services/category.domain-service';
import { CategoryRepositoryInterface } from '../../domain/interfaces/category.repository-interface';

@Injectable()
export class DeleteCategoryUseCase {
  constructor(
    private readonly categoryDomainService: CategoryDomainService,
    private readonly categoryRepository: CategoryRepositoryInterface,
  ) {}

  async execute(id: string): Promise<void> {
    // Find existing category
    const category = await this.categoryRepository.findById(id);

    // Validate category deletion using domain service
    const { canDelete, reason } =
      this.categoryDomainService.validateCategoryDeletion(category);

    if (!canDelete) {
      throw new HttpException(
        reason || 'Category not deleted',
        HttpStatus.NOT_FOUND,
      );
    }

    // Delete category
    await this.categoryRepository.delete(id);
  }
}
