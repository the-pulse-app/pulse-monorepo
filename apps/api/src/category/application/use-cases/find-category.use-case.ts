import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { Category } from '@prisma/client';
import { CategoryRepositoryInterface } from '../../domain/interfaces/category.repository-interface';

@Injectable()
export class FindCategoryUseCase {
  constructor(
    private readonly categoryRepository: CategoryRepositoryInterface,
  ) {}

  async execute(id: string): Promise<Category> {
    const category = await this.categoryRepository.findById(id);

    if (!category) {
      throw new HttpException(
        'No encontramos la categoría',
        HttpStatus.NOT_FOUND,
      );
    }

    return category;
  }

  async findAll(): Promise<Category[]> {
    return this.categoryRepository.findAll();
  }
}
