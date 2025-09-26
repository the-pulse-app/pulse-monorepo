import {
  Controller,
  Post,
  Body,
  Get,
  Param,
  Put,
  Delete,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam } from '@nestjs/swagger';
import { CreateCategoryUseCase } from '../../application/use-cases/create-category.use-case';
import { FindCategoryUseCase } from '../../application/use-cases/find-category.use-case';
import { UpdateCategoryUseCase } from '../../application/use-cases/update-category.use-case';
import { DeleteCategoryUseCase } from '../../application/use-cases/delete-category.use-case';
import {
  CreateCategoryRequestDto,
  CreateCategoryResponseDto,
} from '../dtos/create-category.dto';
import {
  UpdateCategoryRequestDto,
  UpdateCategoryResponseDto,
} from '../dtos/update-category.dto';
import {
  CategoryResponseDto,
  CategoryListResponseDto,
} from '../dtos/category-response.dto';
import { CategorySerializer } from '../serializers/category.serializer';
import { SupabaseAuthGuard } from '@/auth/guards/supabase-auth.guard';
import { RolesGuard } from '@/auth/guards/roles.guard';
import { Roles } from '@/auth/decorators/roles.decorator';
import { UserProfileType } from '@prisma/client';

@ApiTags('Admin - Categories')
@Controller('categories-admin')
@UseGuards(SupabaseAuthGuard, RolesGuard)
@Roles(UserProfileType.admin, UserProfileType.organizer) // TODO: Remove organizer
export class CategoryAdminController {
  constructor(
    private readonly createCategoryUseCase: CreateCategoryUseCase,
    private readonly findCategoryUseCase: FindCategoryUseCase,
    private readonly updateCategoryUseCase: UpdateCategoryUseCase,
    private readonly deleteCategoryUseCase: DeleteCategoryUseCase,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a new category' })
  @ApiResponse({
    status: 201,
    description: 'Category created successfully',
    type: CreateCategoryResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid category data or category already exists',
  })
  async createCategory(
    @Body() createCategoryDto: CreateCategoryRequestDto,
  ): Promise<CreateCategoryResponseDto> {
    const result = await this.createCategoryUseCase.execute(createCategoryDto);
    return CategorySerializer.toCreateResponseDto(result);
  }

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

  @Get(':id')
  @ApiOperation({ summary: 'Get category by ID' })
  @ApiParam({
    name: 'id',
    description: 'Category UUID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: 200,
    description: 'Category found',
    type: CategoryResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Category not found' })
  async findCategory(@Param('id') id: string): Promise<CategoryResponseDto> {
    const category = await this.findCategoryUseCase.execute(id);
    return CategorySerializer.toResponseDto(category);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update category' })
  @ApiParam({
    name: 'id',
    description: 'Category UUID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: 200,
    description: 'Category updated successfully',
    type: UpdateCategoryResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Category not found' })
  @ApiResponse({
    status: 400,
    description: 'Invalid category data or name already exists',
  })
  async updateCategory(
    @Param('id') id: string,
    @Body() updateCategoryDto: UpdateCategoryRequestDto,
  ): Promise<UpdateCategoryResponseDto> {
    const result = await this.updateCategoryUseCase.execute(
      id,
      updateCategoryDto,
    );
    return CategorySerializer.toUpdateResponseDto(result);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete category' })
  @ApiParam({
    name: 'id',
    description: 'Category UUID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({ status: 204, description: 'Category deleted successfully' })
  @ApiResponse({ status: 404, description: 'Category not found' })
  async deleteCategory(@Param('id') id: string): Promise<void> {
    await this.deleteCategoryUseCase.execute(id);
  }
}
