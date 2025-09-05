import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { CategoryDomainService } from '../../domain/services/category.domain-service';
import { CategoryRepositoryInterface } from '../../domain/interfaces/category.repository-interface';
import { UpdateCategoryRequestDto } from '../../presentation/dtos/update-category.dto';
import { UpdateCategoryResponse } from '../types/category.types';

@Injectable()
export class UpdateCategoryUseCase {
  constructor(
    private readonly categoryDomainService: CategoryDomainService,
    private readonly categoryRepository: CategoryRepositoryInterface,
  ) {}

  async execute(
    id: string,
    updateCategoryDto: UpdateCategoryRequestDto,
  ): Promise<UpdateCategoryResponse> {
    const { name, banner } = updateCategoryDto;

    // Find existing category
    const category = await this.categoryRepository.findById(id);

    // Check if another category with same name exists
    const existingCategoryWithSameName =
      await this.categoryRepository.findByName(name);

    // Validate category update using domain service
    const { canUpdate, reason } =
      this.categoryDomainService.validateCategoryUpdate(
        category,
        existingCategoryWithSameName,
        id,
      );

    if (!canUpdate) {
      throw new HttpException(
        reason || 'Category not updated',
        reason === 'Category not found'
          ? HttpStatus.NOT_FOUND
          : HttpStatus.BAD_REQUEST,
      );
    }

    // Update category - using Prisma types!
    const updatedCategory = await this.categoryRepository.update(id, {
      name,
      banner,
    });

    return {
      message: 'Category updated successfully',
      category: updatedCategory,
    };
  }
}
