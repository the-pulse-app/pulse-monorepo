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
import { UpdateOrderUseCase } from '@/order/application/use-cases/update-order.use-case';
import { DeleteOrderUseCase } from '@/order/application/use-cases/delete-order.use-case';
import { ScanTicketUseCase } from '@/order/application/use-cases/scan-ticket.use-case';
import {
  CreateOrderRequestDto,
  CreateOrderResponseDto,
} from '@/order/presentation/dtos/create-order.dto';
import {
  UpdateOrderRequestDto,
  UpdateOrderResponseDto,
} from '@/order/presentation/dtos/update-order.dto';
import {
  OrderResponseDto,
  OrderListResponseDto,
} from '@/order/presentation/dtos/order-response.dto';
import { ScanTicketRequestDto } from '@/order/presentation/dtos/scan-ticket-request.dto';
import {
  ScanTicketSuccessResponseDto,
  ScanTicketErrorResponseDto,
} from '@/order/presentation/dtos/scan-ticket-response.dto';
import { OrderSerializer } from '@/order/presentation/serializers/order.serializer';
import { SupabaseAuthGuard } from '@/auth/guards/supabase-auth.guard';
import { RolesGuard } from '@/auth/guards/roles.guard';
import { Roles } from '@/auth/decorators/roles.decorator';
import { CurrentUser } from '@/auth/decorators/current-user.decorator';
import { UserProfileType } from '@prisma/client';

@ApiTags('Admin - Orders')
@Controller('orders-admin')
@UseGuards(SupabaseAuthGuard, RolesGuard)
@Roles(UserProfileType.admin, UserProfileType.organizer)
export class OrderAdminController {
  constructor(
    private readonly createOrderUseCase: CreateOrderUseCase,
    private readonly findOrderUseCase: FindOrderUseCase,
    private readonly updateOrderUseCase: UpdateOrderUseCase,
    private readonly deleteOrderUseCase: DeleteOrderUseCase,
    private readonly scanTicketUseCase: ScanTicketUseCase,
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
    @Body() createOrderDto: CreateOrderRequestDto & { userId: string },
  ): Promise<CreateOrderResponseDto> {
    const result = await this.createOrderUseCase.execute(createOrderDto);
    return OrderSerializer.toCreateResponseDto(result);
  }

  @Get()
  @ApiOperation({ summary: 'Get all orders' })
  @ApiQuery({
    name: 'userId',
    description: 'Filter by user ID',
    required: false,
  })
  @ApiQuery({
    name: 'status',
    description: 'Filter by status',
    required: false,
  })
  @ApiQuery({
    name: 'startDate',
    description: 'Filter from date (ISO string)',
    required: false,
  })
  @ApiQuery({
    name: 'endDate',
    description: 'Filter to date (ISO string)',
    required: false,
  })
  @ApiQuery({
    name: 'page',
    description: 'Page number',
    required: false,
    type: Number,
  })
  @ApiQuery({
    name: 'limit',
    description: 'Items per page',
    required: false,
    type: Number,
  })
  @ApiResponse({
    status: 200,
    description: 'Orders retrieved successfully',
    type: OrderListResponseDto,
  })
  async findAllOrders(
    @Query('userId') userId?: string,
    @Query('status') status?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ): Promise<OrderListResponseDto> {
    const options = {
      userId,
      status,
      startDate: startDate ? new Date(startDate) : undefined,
      endDate: endDate ? new Date(endDate) : undefined,
      page: page ? Number(page) : undefined,
      limit: limit ? Number(limit) : undefined,
    };

    const orders = await this.findOrderUseCase.findAll(options);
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
  async findOrder(@Param('id') id: string): Promise<OrderResponseDto> {
    const order = await this.findOrderUseCase.execute(id);
    return OrderSerializer.toResponseDto(order);
  }

  @Get('user/:userId')
  @ApiOperation({ summary: 'Get orders by user ID' })
  @ApiParam({
    name: 'userId',
    description: 'User UUID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: 200,
    description: 'Orders found',
    type: OrderListResponseDto,
  })
  async findOrdersByUserId(
    @Param('userId') userId: string,
  ): Promise<OrderListResponseDto> {
    const orders = await this.findOrderUseCase.findByUserId(userId);
    return OrderSerializer.toListResponseDto(orders);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update order' })
  @ApiParam({
    name: 'id',
    description: 'Order UUID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: 200,
    description: 'Order updated successfully',
    type: UpdateOrderResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Order not found' })
  @ApiResponse({
    status: 400,
    description: 'Invalid order data or order cannot be updated',
  })
  async updateOrder(
    @Param('id') id: string,
    @Body() updateOrderDto: UpdateOrderRequestDto,
  ): Promise<UpdateOrderResponseDto> {
    const result = await this.updateOrderUseCase.execute(id, updateOrderDto);
    return OrderSerializer.toUpdateResponseDto(result);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete order' })
  @ApiParam({
    name: 'id',
    description: 'Order UUID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({ status: 204, description: 'Order deleted successfully' })
  @ApiResponse({ status: 404, description: 'Order not found' })
  @ApiResponse({
    status: 400,
    description: 'Order cannot be deleted',
  })
  async deleteOrder(@Param('id') id: string): Promise<void> {
    await this.deleteOrderUseCase.execute(id);
  }

  @Post('dashboard/:activityId/scanner')
  @ApiOperation({ summary: 'Scan ticket QR code' })
  @ApiParam({
    name: 'activityId',
    description: 'Activity UUID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: 200,
    description: 'Ticket scanned successfully',
    type: ScanTicketSuccessResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Ticket already scanned or invalid QR data',
    type: ScanTicketErrorResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Order or ticket not found' })
  async scanTicket(
    @Param('activityId') activityId: string,
    @Body() scanData: ScanTicketRequestDto,
    @CurrentUser() currentUser: any,
  ): Promise<ScanTicketSuccessResponseDto> {
    return await this.scanTicketUseCase.execute(
      activityId,
      scanData,
      currentUser.id,
    );
  }
}
