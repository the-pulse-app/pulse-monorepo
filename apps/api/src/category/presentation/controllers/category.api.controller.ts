import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { FindCategoryUseCase } from '../../application/use-cases/find-category.use-case';

import { CategoryListResponseDto } from '../dtos/category-response.dto';
import { CategorySerializer } from '../serializers/category.serializer';
import {
  BypassAuth,
  SupabaseAuthGuard,
} from '@/auth/guards/supabase-auth.guard';

@ApiTags('Categories')
@Controller('categories')
@UseGuards(SupabaseAuthGuard)
@BypassAuth(true)
export class CategoryController {
  constructor(private readonly findCategoryUseCase: FindCategoryUseCase) {}

  @Get()
  @ApiOperation({ summary: 'Get all categories' })
  @ApiResponse({
    status: 200,
    description: 'Categories retrieved successfully',
    type: CategoryListResponseDto,
  })
  async findAllCategories(): Promise<CategoryListResponseDto> {
    const categories = await this.findCategoryUseCase.findAll();
    return CategorySerializer.toListResponseDto(categories);
  }
}
