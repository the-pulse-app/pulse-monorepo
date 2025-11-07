import {
  Controller,
  Post,
  Body,
  Get,
  Param,
  UseGuards,
  BadRequestException,
  Query,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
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
import { UserActivitiesResponseDto } from '@/order/presentation/dtos/user-activities-response.dto';
import { UserActivitiesSerializer } from '@/order/presentation/serializers/user-activities.serializer';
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

  @Get('my-activities')
  @ApiOperation({ summary: 'Get current user purchased activities' })
  @ApiQuery({
    name: 'type',
    required: false,
    enum: ['upcoming', 'past'],
    description: 'Filter activities by time (upcoming or past)',
  })
  @ApiResponse({
    status: 200,
    description: 'Activities retrieved successfully',
    type: UserActivitiesResponseDto,
  })
  async getMyActivities(
    @CurrentUser() user: RequestUser,
    @Query('type') type?: 'upcoming' | 'past',
  ): Promise<UserActivitiesResponseDto> {
    const orders = await this.findOrderUseCase.findUserActivities(
      user.profiles.customer.id,
      type,
    );

    const response = UserActivitiesSerializer.toUserActivitiesResponse(orders);

    console.log('🚀 ~ OrderController ~ getMyActivities ~ Final response:', {
      type,
      total: response.total,
      activitiesCount: response.activities.length,
    });

    return response;
  }

  @Get('activity/:activityId')
  @ApiOperation({ summary: 'Get current user orders for specific activity' })
  @ApiParam({
    name: 'activityId',
    description: 'Activity UUID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: 200,
    description: 'Activity orders retrieved successfully',
    type: OrderListResponseDto,
  })
  async getActivityOrders(
    @Param('activityId') activityId: string,
    @CurrentUser() user: RequestUser,
  ): Promise<OrderListResponseDto> {
    console.log('🚀 ~ OrderController ~ getActivityOrders ~ params:', {
      activityId,
      userId: user.profiles.customer.id,
    });

    const orders = await this.findOrderUseCase.findByUserId(
      user.profiles.customer.id,
    );

    // Filter orders for the specific activity
    const activityOrders = orders.filter(
      (order) => order.activityId === activityId,
    );

    console.log('🚀 ~ OrderController ~ getActivityOrders ~ Filtered orders:', {
      totalOrders: orders.length,
      activityOrders: activityOrders.length,
      activityId,
      orders: activityOrders.map((o) => ({
        id: o.id,
        activityId: o.activityId,
        status: o.status,
        total: o.total,
      })),
    });

    const response = OrderSerializer.toListResponseDto(activityOrders);

    console.log('🚀 ~ OrderController ~ getActivityOrders ~ Response:', {
      total: response.total,
      ordersCount: response.orders?.length || 0,
    });

    return response;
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
