import { Controller, Post, Body, Get, Param, UseGuards } from '@nestjs/common';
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
import { OrderSerializer } from '@/order/presentation/serializers/order.serializer';
import { SupabaseAuthGuard } from '@/auth/guards/supabase-auth.guard';
import { CurrentUser } from '@/auth/decorators/current-user.decorator';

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
    @CurrentUser() user: any,
  ): Promise<CreateOrderResponseDto> {
    // Ensure the order is created for the authenticated user
    const orderData = {
      ...createOrderDto,
      userId: user.id,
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
  async getMyOrders(@CurrentUser() user: any): Promise<OrderListResponseDto> {
    const orders = await this.findOrderUseCase.findByUserId(user.id);
    return OrderSerializer.toListResponseDto(orders);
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
    @CurrentUser() user: any,
  ): Promise<OrderResponseDto> {
    const order = await this.findOrderUseCase.execute(id);

    // Ensure user can only access their own orders
    if (order.userId !== user.id) {
      throw new Error('Access denied');
    }

    return OrderSerializer.toResponseDto(order);
  }
}
