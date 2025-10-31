import {
  Controller,
  Post,
  Body,
  Get,
  Param,
  UseGuards,
  BadRequestException,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam } from '@nestjs/swagger';
import { CreateOrderUseCase } from '@/order/application/use-cases/create-order.use-case';
import { FindOrderUseCase } from '@/order/application/use-cases/find-order.use-case';
import {
  CreateOrderRequestDto,
  CreateOrderResponseDto,
} from '@/order/presentation/dtos/create-order.dto';
import {
  OrderResponseDto,
  OrderListResponseDto,
} from '@/order/presentation/dtos/order-response.dto';
import { ActivityOrdersResponseDto } from '@/order/presentation/dtos/order-activity-response.dto';
import { OrderActivitySerializer } from '@/order/presentation/serializers/order-activity.serializer';
import { OrderSerializer } from '@/order/presentation/serializers/order.serializer';
import { SupabaseAuthGuard } from '@/auth/guards/supabase-auth.guard';
import { CurrentUser } from '@/auth/decorators/current-user.decorator';
import type { RequestUser } from '@/auth/types/request-user.interface';

@ApiTags('Orders')
@Controller('orders')
@UseGuards(SupabaseAuthGuard)
export class OrderController {
  constructor(
    private readonly createOrderUseCase: CreateOrderUseCase,
    private readonly findOrderUseCase: FindOrderUseCase,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a new order' })
  @ApiResponse({
    status: 201,
    description: 'Order created successfully',
    type: CreateOrderResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid order data',
  })
  async createOrder(
    @Body() createOrderDto: CreateOrderRequestDto,
    @CurrentUser() user: RequestUser,
  ): Promise<CreateOrderResponseDto> {
    // Ensure the order is created for the authenticated user
    const id = user.profiles.customer.id;
    const orderData: CreateOrderRequestDto & { userId: string } = {
      ...createOrderDto,
      userId: id,
    };

    const result = await this.createOrderUseCase.execute(orderData);

    return OrderSerializer.toCreateResponseDto(result);
  }

  @Get('my-orders')
  @ApiOperation({ summary: 'Get current user orders' })
  @ApiResponse({
    status: 200,
    description: 'Orders retrieved successfully',
    type: OrderListResponseDto,
  })
  async getMyOrders(
    @CurrentUser() user: RequestUser,
  ): Promise<OrderListResponseDto> {
    const orders = await this.findOrderUseCase.findByUserId(user.id);
    console.log('🚀 ~ OrderController ~ getMyOrders ~ orders:', orders);
    return OrderSerializer.toListResponseDto(orders);
  }

  @Get('my-activities')
  @ApiOperation({ summary: 'Get current user activities from orders' })
  @ApiResponse({
    status: 200,
    description: 'Activities retrieved successfully',
    type: [ActivityOrdersResponseDto],
  })
  async getMyActivities(
    @CurrentUser() user: RequestUser,
  ): Promise<ActivityOrdersResponseDto[]> {
    const orders = await this.findOrderUseCase.findActivitiesByUserId(
      user.profiles.customer.id,
    );
    return OrderActivitySerializer.toActivityOrdersResponse(orders);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get order by ID' })
  @ApiParam({
    name: 'id',
    description: 'Order UUID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: 200,
    description: 'Order found',
    type: OrderResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Order not found' })
  async findOrder(
    @Param('id') id: string,
    @CurrentUser() user: RequestUser,
  ): Promise<OrderResponseDto> {
    const order = await this.findOrderUseCase.execute(id);

    // Ensure user can only access their own orders
    if (order.userId !== user.profiles.customer.id) {
      throw new BadRequestException('Access denied');
    }

    return OrderSerializer.toResponseDto(order);
  }
}
