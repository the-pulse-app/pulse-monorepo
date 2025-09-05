import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { CategoryDomainService } from '../../domain/services/category.domain-service';
import { CategoryRepositoryInterface } from '../../domain/interfaces/category.repository-interface';
import { CreateCategoryRequestDto } from '../../presentation/dtos/create-category.dto';
import { CreateCategoryResponse } from '../types/category.types';

@Injectable()
export class CreateCategoryUseCase {
  constructor(
    private readonly categoryDomainService: CategoryDomainService,
    private readonly categoryRepository: CategoryRepositoryInterface,
  ) {}

  async execute(
    createCategoryDto: CreateCategoryRequestDto,
  ): Promise<CreateCategoryResponse> {
    const { name, banner } = createCategoryDto;

    // Check if category with same name exists
    const existingCategory = await this.categoryRepository.findByName(name);

    // Validate category creation using domain service
    const { canCreate, reason } =
      this.categoryDomainService.validateCategoryCreation(existingCategory);

    if (!canCreate) {
      throw new HttpException(
        reason || 'Category not created',
        HttpStatus.BAD_REQUEST,
      );
    }

    // Save category - using Prisma types!
    const savedCategory = await this.categoryRepository.save({ name, banner });

    return {
      message: 'Category created successfully',
      category: savedCategory,
    };
  }
}
