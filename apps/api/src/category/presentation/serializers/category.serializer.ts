import { Category } from '@prisma/client';
import {
  CategoryResponseDto,
  CategoryListResponseDto,
} from '../dtos/category-response.dto';
import { CreateCategoryResponseDto } from '../dtos/create-category.dto';
import { UpdateCategoryResponseDto } from '../dtos/update-category.dto';
import {
  CreateCategoryResponse,
  UpdateCategoryResponse,
} from '../../application/types/category.types';

export class CategorySerializer {
  static toResponseDto(category: Category): CategoryResponseDto {
    return {
      id: category.id,
      name: category.name,
      banner: category.banner || undefined,
      createdAt: category.createdAt,
      updatedAt: category.updatedAt,
    };
  }

  static toListResponseDto(categories: Category[]): CategoryListResponseDto {
    return {
      categories: categories.map((category) => this.toResponseDto(category)),
    };
  }

  static toCreateResponseDto(
    response: CreateCategoryResponse,
  ): CreateCategoryResponseDto {
    return {
      message: response.message,
      category: this.toResponseDto(response.category),
    };
  }

  static toUpdateResponseDto(
    response: UpdateCategoryResponse,
  ): UpdateCategoryResponseDto {
    return {
      message: response.message,
      category: this.toResponseDto(response.category),
    };
  }
}
