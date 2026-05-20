import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';
import { SupabaseAuthGuard } from '@/auth/guards/supabase-auth.guard';
import { RolesGuard } from '@/auth/guards/roles.guard';
import { Roles } from '@/auth/decorators/roles.decorator';
import { CurrentUser } from '@/auth/decorators/current-user.decorator';
import type { RequestUser } from '@/auth/types/request-user.interface';
import { TransferOrderItemUseCase } from '@/order/application/use-cases/transfer-order-item.use-case';
import { FindUserOrderItemsUseCase } from '@/order/application/use-cases/find-user-order-items.use-case';
import { FindUserActivityOrderItemsUseCase } from '@/order/application/use-cases/find-user-activity-order-items.use-case';
import { FindOrderItemTransfersUseCase } from '@/order/application/use-cases/find-order-item-transfers.use-case';
import { AssignOrderItemScheduleUseCase } from '@/order/application/use-cases/assign-order-item-schedule.use-case';
import {
  TransferOrderItemRequestDto,
  TransferOrderItemResponseDto,
} from '@/order/presentation/dtos/transfer-order-item.dto';
import { OrderItemListResponseDto } from '@/order/presentation/dtos/order-item-response.dto';
import {
  OrderItemActivityItemsQueryDto,
  OrderItemActivityItemsResponseDto,
} from '@/order/presentation/dtos/order-item-activity-items.dto';
import { OrderItemTransferLogListResponseDto } from '@/order/presentation/dtos/order-item-transfer-log.dto';
import {
  AssignOrderItemScheduleRequestDto,
  AssignOrderItemScheduleResponseDto,
} from '@/order/presentation/dtos/assign-order-item-schedule.dto';
import { OrderItemSerializer } from '@/order/presentation/serializers/order-item.serializer';
import { UserProfileType } from '@prisma/client';

@ApiTags('OrderItems')
@Controller('order-items')
export class OrderItemController {
  constructor(
    private readonly transferOrderItemUseCase: TransferOrderItemUseCase,
    private readonly findUserOrderItemsUseCase: FindUserOrderItemsUseCase,
    private readonly findUserActivityOrderItemsUseCase: FindUserActivityOrderItemsUseCase,
    private readonly findOrderItemTransfersUseCase: FindOrderItemTransfersUseCase,
    private readonly assignOrderItemScheduleUseCase: AssignOrderItemScheduleUseCase,
  ) {}

  @Get('my-items')
  @UseGuards(SupabaseAuthGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get current user order items' })
  @ApiResponse({
    status: 200,
    description: 'Order items retrieved successfully',
    type: OrderItemListResponseDto,
  })
  async getMyItems(
    @CurrentUser() user: RequestUser,
  ): Promise<OrderItemListResponseDto> {
    const items = await this.findUserOrderItemsUseCase.execute(
      user.profiles.customer.id,
    );

    return OrderItemSerializer.toListResponseDto(items);
  }

  @Get('my-activity-items')
  @UseGuards(SupabaseAuthGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Get current user order items for a specific activity',
  })
  @ApiResponse({
    status: 200,
    description: 'Order items for activity retrieved successfully',
    type: OrderItemActivityItemsResponseDto,
  })
  async getMyActivityItems(
    @CurrentUser() user: RequestUser,
    @Query() query: OrderItemActivityItemsQueryDto,
  ): Promise<OrderItemActivityItemsResponseDto> {
    const items = await this.findUserActivityOrderItemsUseCase.execute(
      user.profiles.customer.id,
      query.activityId,
    );

    return OrderItemSerializer.toActivityItemsResponseDto(
      items,
      user.profiles.customer.id,
    );
  }

  @Post(':orderItemId/transfer')
  @UseGuards(SupabaseAuthGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Transfer order item to another user' })
  @ApiParam({
    name: 'orderItemId',
    description: 'Order item UUID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: 200,
    description: 'Order item transferred successfully',
    type: TransferOrderItemResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Invalid transfer request' })
  @ApiResponse({
    status: 404,
    description: 'Order item or recipient not found',
  })
  async transferOrderItem(
    @Param('orderItemId') orderItemId: string,
    @Body() payload: TransferOrderItemRequestDto,
    @CurrentUser() user: RequestUser,
  ): Promise<TransferOrderItemResponseDto> {
    return await this.transferOrderItemUseCase.execute(
      orderItemId,
      user.profiles.customer.id,
      payload,
    );
  }

  @Post(':orderItemId/schedule')
  @UseGuards(SupabaseAuthGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Assign a schedule slot to an order item' })
  @ApiParam({
    name: 'orderItemId',
    description: 'Order item UUID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: 200,
    description: 'Schedule assigned successfully',
    type: AssignOrderItemScheduleResponseDto,
  })
  async assignSchedule(
    @Param('orderItemId') orderItemId: string,
    @Body() payload: AssignOrderItemScheduleRequestDto,
    @CurrentUser() user: RequestUser,
  ): Promise<AssignOrderItemScheduleResponseDto> {
    const item = await this.assignOrderItemScheduleUseCase.execute({
      orderItemId,
      requesterUserId: user.profiles.customer.id,
      scheduleSlotId: payload.scheduleSlotId,
    });

    return {
      message: 'Horario asignado con éxito',
      item: OrderItemSerializer.toActivityItemResponseDto(
        item,
        user.profiles.customer.id,
      ),
    };
  }

  @Get(':orderItemId/transfers')
  @UseGuards(SupabaseAuthGuard, RolesGuard)
  @Roles(UserProfileType.admin)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get order item transfer history' })
  @ApiParam({
    name: 'orderItemId',
    description: 'Order item UUID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: 200,
    description: 'Transfer history retrieved successfully',
    type: OrderItemTransferLogListResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Order item not found' })
  async getOrderItemTransfers(
    @Param('orderItemId') orderItemId: string,
  ): Promise<OrderItemTransferLogListResponseDto> {
    return await this.findOrderItemTransfersUseCase.execute(orderItemId);
  }
}
