import {
  Controller,
  Post,
  Get,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiBody,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import { CreateSellableUseCase } from '../../application/use-cases/create-sellable.use-case';
import { FindSellableUseCase } from '../../application/use-cases/find-sellable.use-case';
import { UpdateSellableUseCase } from '../../application/use-cases/update-sellable.use-case';
import { DeleteSellableUseCase } from '../../application/use-cases/delete-sellable.use-case';
import {
  CreateSellableRequestDto,
  CreateSellableResponseDto,
} from '../dtos/create-sellable.dto';
import {
  UpdateSellableRequestDto,
  UpdateSellableResponseDto,
} from '../dtos/update-sellable.dto';
import {
  SellableResponseDto,
  SellableListResponseDto,
} from '../dtos/sellable-response.dto';
import { SellableSerializer } from '../serializers/sellable.serializer';
import { SupabaseAuthGuard } from '@/auth/guards/supabase-auth.guard';
import { Roles } from '@/auth/decorators/roles.decorator';
import { UserProfileType } from '@prisma/client';
import { RolesGuard } from '@/auth/guards/roles.guard';

@ApiTags('Admin - Sellables')
@ApiBearerAuth()
@Controller('sellables-admin')
@UseGuards(SupabaseAuthGuard, RolesGuard)
export class SellableAdminController {
  constructor(
    private readonly createSellableUseCase: CreateSellableUseCase,
    private readonly findSellableUseCase: FindSellableUseCase,
    private readonly updateSellableUseCase: UpdateSellableUseCase,
    private readonly deleteSellableUseCase: DeleteSellableUseCase,
  ) {}

  @Post()
  @Roles(UserProfileType.admin, UserProfileType.organizer)
  @ApiOperation({ summary: 'Create a new sellable' })
  @ApiBody({
    type: CreateSellableRequestDto,
    description: 'Sellable creation data',
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Sellable created successfully',
    type: CreateSellableResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid sellable data',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Insufficient permissions',
  })
  async createSellable(
    @Body() createSellableDto: CreateSellableRequestDto,
  ): Promise<CreateSellableResponseDto> {
    const result = await this.createSellableUseCase.execute({
      activityId: createSellableDto.activityId,
      scheduleId: createSellableDto.scheduleId,
      type: createSellableDto.type,
      name: createSellableDto.name,
      description: createSellableDto.description,
      image: createSellableDto.image,
      price: createSellableDto.price,
      quantity: createSellableDto.quantity,
      minQuantity: createSellableDto.minQuantity,
      maxQuantity: createSellableDto.maxQuantity,
      step: createSellableDto.step,
      transferable: createSellableDto.transferable,
      visible: createSellableDto.visible,
      linkedToSchedules: createSellableDto.linkedToSchedules,
      isClaimableFree: createSellableDto.isClaimableFree,
    });
    return SellableSerializer.toCreateResponseDto(result.sellable);
  }

  @Get()
  @Roles(UserProfileType.admin, UserProfileType.organizer)
  @ApiOperation({ summary: 'Get all sellables' })
  @ApiQuery({
    name: 'activityId',
    required: false,
    description: 'Filter by activity ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Sellables retrieved successfully',
    type: SellableListResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Insufficient permissions',
  })
  async findAllSellables(
    @Query('activityId') activityId?: string,
  ): Promise<SellableListResponseDto> {
    let result;

    if (activityId) {
      result = await this.findSellableUseCase.findByActivityId(activityId);
    } else {
      result = await this.findSellableUseCase.findAll();
    }

    return SellableSerializer.toListResponseDto(result.sellables);
  }

  @Get(':id')
  @Roles(UserProfileType.admin, UserProfileType.organizer)
  @ApiOperation({ summary: 'Get sellable by ID' })
  @ApiParam({
    name: 'id',
    description: 'Sellable ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Sellable retrieved successfully',
    type: SellableResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Sellable not found',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Insufficient permissions',
  })
  async findSellableById(
    @Param('id') id: string,
  ): Promise<SellableResponseDto | null> {
    const result = await this.findSellableUseCase.findById(id);
    return result.sellable
      ? SellableSerializer.toResponseDto(result.sellable, {
          hasOrderItems: result.hasOrderItems,
        })
      : null;
  }

  @Put(':id')
  @Roles(UserProfileType.admin, UserProfileType.organizer)
  @ApiOperation({ summary: 'Update sellable by ID' })
  @ApiParam({
    name: 'id',
    description: 'Sellable ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiBody({
    type: UpdateSellableRequestDto,
    description: 'Sellable update data',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Sellable updated successfully',
    type: UpdateSellableResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid sellable data',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Sellable not found',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Insufficient permissions',
  })
  async updateSellable(
    @Param('id') id: string,
    @Body() updateSellableDto: UpdateSellableRequestDto,
  ): Promise<UpdateSellableResponseDto> {
    const result = await this.updateSellableUseCase.execute(id, {
      type: updateSellableDto.type,
      name: updateSellableDto.name,
      description: updateSellableDto.description,
      image: updateSellableDto.image,
      price: updateSellableDto.price,
      quantity: updateSellableDto.quantity,
      minQuantity: updateSellableDto.minQuantity,
      maxQuantity: updateSellableDto.maxQuantity,
      step: updateSellableDto.step,
      transferable: updateSellableDto.transferable,
      visible: updateSellableDto.visible,
      linkedToSchedules: updateSellableDto.linkedToSchedules,
      isClaimableFree: updateSellableDto.isClaimableFree,
    });
    return SellableSerializer.toUpdateResponseDto(result.sellable);
  }

  @Delete(':id')
  @Roles(UserProfileType.admin, UserProfileType.organizer)
  @ApiOperation({ summary: 'Delete sellable by ID' })
  @ApiParam({
    name: 'id',
    description: 'Sellable ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Sellable deleted successfully',
    schema: {
      type: 'object',
      properties: {
        message: {
          type: 'string',
          example: 'Sellable deleted successfully',
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Sellable not found',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Insufficient permissions',
  })
  async deleteSellable(@Param('id') id: string): Promise<{ message: string }> {
    await this.deleteSellableUseCase.execute(id);
    return { message: 'Sellable deleted successfully' };
  }
}
