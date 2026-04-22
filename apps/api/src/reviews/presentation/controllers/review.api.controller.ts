import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import type { Request } from 'express';

import {
  SupabaseAuthGuard,
  BypassAuth,
} from '@/auth/guards/supabase-auth.guard';
import { RequestUser } from '@/auth/types/request-user.interface';

import { CreateReviewUseCase } from '@/reviews/application/use-cases/create-review.use-case';
import { FindReviewUseCase } from '@/reviews/application/use-cases/find-review.use-case';

import { CreateReviewRequestDto } from '@/reviews/presentation/dtos/create-review.dto';
import {
  ReviewListResponseDto,
  ReviewResponseDto,
} from '@/reviews/presentation/dtos/review-response.dto';
import { ReviewSerializer } from '@/reviews/presentation/serializers/review.serializer';

@ApiTags('reviews')
@Controller('reviews')
export class ReviewController {
  constructor(
    private readonly createReviewUseCase: CreateReviewUseCase,
    private readonly findReviewUseCase: FindReviewUseCase,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a new review (auth required)' })
  @ApiResponse({
    status: 201,
    description: 'Review created successfully',
    type: ReviewResponseDto,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @UseGuards(SupabaseAuthGuard)
  async create(
    @Body() dto: CreateReviewRequestDto,
    @Req() req: Request & { user: RequestUser },
  ): Promise<ReviewResponseDto> {
    const authUser = req.user;
    const customerProfile = authUser?.profiles?.customer || null;
    const result = await this.createReviewUseCase.execute(dto, customerProfile);

    return ReviewSerializer.toResponseDto(result.review);
  }

  @Get()
  @ApiOperation({
    summary: 'Get reviews (optionally filtered by activityId or organizerId)',
  })
  @ApiResponse({
    status: 200,
    description: 'Reviews retrieved successfully',
    type: ReviewListResponseDto,
  })
  @ApiQuery({
    name: 'activityId',
    required: false,
    description: 'Filter by activity reference (UUID or normalized title)',
  })
  @ApiQuery({
    name: 'organizerId',
    required: false,
    description: 'Filter by organizer (UserProfile) ID',
  })
  @UseGuards(SupabaseAuthGuard)
  @BypassAuth(true) // público
  async find(
    @Query('activityId') activityId?: string,
    @Query('organizerId') organizerId?: string,
  ): Promise<ReviewListResponseDto | null> {
    const result = await this.findReviewUseCase.findWithFilters({
      activityId,
      organizerId,
    });
    return result.reviews
      ? ReviewSerializer.toListResponseDto(result.reviews)
      : null;
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get review by ID' })
  @ApiParam({
    name: 'id',
    description: 'Review ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: 200,
    description: 'Review retrieved successfully',
    type: ReviewResponseDto,
  })
  @UseGuards(SupabaseAuthGuard)
  @BypassAuth(true) // público
  async findById(@Param('id') id: string): Promise<ReviewResponseDto | null> {
    const result = await this.findReviewUseCase.findById(id);
    return result.review ? ReviewSerializer.toResponseDto(result.review) : null;
  }
}
