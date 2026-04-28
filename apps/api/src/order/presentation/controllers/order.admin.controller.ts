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
  NotFoundException,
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
import { ScanOrderItemUseCase } from '@/order/application/use-cases/scan-order-item.use-case';
import { ApproveBankTransferUseCase } from '@/order/application/use-cases/approve-bank-transfer.use-case';
import { GetBankTransferReceiptUrlUseCase } from '@/order/application/use-cases/get-bank-transfer-receipt-url.use-case';
import { GetMercadoPagoPaymentsUseCase } from '@/order/application/use-cases/get-mercadopago-payments.use-case';
import {
  CreateOrderRequestDto,
  CreateOrderResponseDto,
} from '@/order/presentation/dtos/create-order.dto';
import {
  UpdateOrderRequestDto,
  UpdateOrderResponseDto,
} from '@/order/presentation/dtos/update-order.dto';
import { OrderListResponseDto } from '@/order/presentation/dtos/order-response.dto';
import {
  OrdersAdminDetailResponseDto,
  OrdersAdminListResponseDto,
} from '@/order/presentation/dtos/order-admin-response.dto';
import { BankTransferSignedUrlResponseDto } from '@/order/presentation/dtos/bank-transfer.dto';
import { MercadoPagoPaymentsAdminResponseDto } from '@/order/presentation/dtos/mercadopago-payments-response.dto';
import { ScanOrderItemRequestDto } from '@/order/presentation/dtos/scan-order-item-request.dto';
import {
  ScanOrderItemSuccessResponseDto,
  ScanOrderItemErrorResponseDto,
} from '@/order/presentation/dtos/scan-order-item-response.dto';
import { OrderSerializer } from '@/order/presentation/serializers/order.serializer';
import { SupabaseAuthGuard } from '@/auth/guards/supabase-auth.guard';
import { RolesGuard } from '@/auth/guards/roles.guard';
import { Roles } from '@/auth/decorators/roles.decorator';
import { CurrentUser } from '@/auth/decorators/current-user.decorator';
import { OrderStatus, UserProfileType } from '@prisma/client';
import type { RequestUser } from '@/auth/types/request-user.interface';
import { resolveEffectiveOrganizerId } from '@/auth/utils/impersonation-context';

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
    private readonly scanOrderItemUseCase: ScanOrderItemUseCase,
    private readonly approveBankTransferUseCase: ApproveBankTransferUseCase,
    private readonly getBankTransferReceiptUrlUseCase: GetBankTransferReceiptUrlUseCase,
    private readonly getMercadoPagoPaymentsUseCase: GetMercadoPagoPaymentsUseCase,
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
  @ApiOperation({ summary: 'Get organizer orders (paginated)' })
  @ApiQuery({
    name: 'status',
    description: 'Filter by status (multiple values accepted)',
    required: false,
    enum: OrderStatus,
    isArray: true,
  })
  @ApiQuery({
    name: 'search',
    description:
      'Search by buyer name/email, order id/reference, activity title',
    required: false,
  })
  @ApiQuery({
    name: 'activityId',
    description: 'Filter by activity ID',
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
  @ApiQuery({
    name: 'sortBy',
    description: 'Sort by field',
    required: false,
    enum: ['createdAt', 'date', 'total'],
  })
  @ApiQuery({
    name: 'sortDir',
    description: 'Sort direction',
    required: false,
    enum: ['asc', 'desc'],
  })
  @ApiResponse({
    status: 200,
    description: 'Orders retrieved successfully',
    type: OrdersAdminListResponseDto,
  })
  async findAllOrders(
    @CurrentUser() currentUser: RequestUser,
    @Query('status') status?: string | string[],
    @Query('search') search?: string,
    @Query('activityId') activityId?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('sortBy') sortBy?: 'createdAt' | 'date' | 'total',
    @Query('sortDir') sortDir?: 'asc' | 'desc',
  ): Promise<OrdersAdminListResponseDto> {
    const organizerId =
      currentUser.hasAdmin && !currentUser.isImpersonating
        ? undefined
        : (resolveEffectiveOrganizerId(currentUser) ?? undefined);
    const parsedPage = page ? Number(page) : 1;
    const parsedLimit = limit ? Number(limit) : 20;

    if (!organizerId && !currentUser.hasAdmin) {
      return {
        data: [],
        meta: {
          page: parsedPage,
          limit: parsedLimit,
          total: 0,
          totalPages: 0,
        },
        summary: {
          totalOrders: 0,
          approvedCount: 0,
          pendingCount: 0,
          cancelledCount: 0,
          rejectedCount: 0,
          totalRevenueApprovedCents: 0,
        },
      };
    }

    const rawStatus = Array.isArray(status)
      ? status
      : status
        ? status.split(',')
        : [];
    const statusValues = rawStatus.filter((value): value is OrderStatus =>
      ['pending', 'approved', 'cancelled', 'rejected'].includes(value),
    );

    const orders = await this.findOrderUseCase.findByOrganizerPaginated({
      organizerId,
      page: parsedPage,
      limit: parsedLimit,
      status: statusValues.length ? statusValues : undefined,
      search,
      activityId,
      startDate: startDate ? new Date(startDate) : undefined,
      endDate: endDate ? new Date(endDate) : undefined,
      sortBy,
      sortDir,
    });

    return OrderSerializer.toAdminPaginatedListResponseDto(orders);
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

  @Get(':id')
  @ApiOperation({ summary: 'Get organizer order by ID' })
  @ApiParam({
    name: 'id',
    description: 'Order UUID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: 200,
    description: 'Order found',
    type: OrdersAdminDetailResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Order not found' })
  async findOrder(
    @Param('id') id: string,
    @CurrentUser() currentUser: RequestUser,
  ): Promise<OrdersAdminDetailResponseDto> {
    const organizerId = resolveEffectiveOrganizerId(currentUser);

    if (currentUser.hasAdmin && !currentUser.isImpersonating) {
      const order = await this.findOrderUseCase.execute(id);
      return OrderSerializer.toAdminDetailResponseDto(order);
    }

    if (!organizerId) {
      throw new NotFoundException('No encontramos la orden');
    }

    const order = await this.findOrderUseCase.executeForOrganizer(
      id,
      organizerId,
    );
    return OrderSerializer.toAdminDetailResponseDto(order);
  }

  @Get(':id/bank-transfer-receipt-url')
  @ApiOperation({
    summary: 'Get signed URL for organizer bank transfer receipt access',
  })
  @ApiResponse({
    status: 200,
    description: 'Signed URL generated successfully',
    type: BankTransferSignedUrlResponseDto,
  })
  async getBankTransferReceiptUrlForOrganizer(
    @Param('id') id: string,
    @CurrentUser() currentUser: RequestUser,
  ): Promise<BankTransferSignedUrlResponseDto> {
    const organizerId = resolveEffectiveOrganizerId(currentUser);

    if (!organizerId) {
      throw new NotFoundException('No encontramos la orden');
    }

    return this.getBankTransferReceiptUrlUseCase.executeForOrganizer(
      id,
      organizerId,
    );
  }

  @Get(':id/mercadopago-payments')
  @ApiOperation({
    summary: 'Search Mercado Pago payments for an organizer order',
  })
  @ApiResponse({
    status: 200,
    description: 'Mercado Pago payments retrieved successfully',
    type: MercadoPagoPaymentsAdminResponseDto,
  })
  @ApiResponse({
    status: 404,
    description: 'Order not found',
  })
  async getMercadoPagoPayments(
    @Param('id') id: string,
    @CurrentUser() currentUser: RequestUser,
  ): Promise<MercadoPagoPaymentsAdminResponseDto> {
    const organizerId = resolveEffectiveOrganizerId(currentUser);

    if (currentUser.hasAdmin && !currentUser.isImpersonating) {
      return this.getMercadoPagoPaymentsUseCase.execute(id);
    }

    if (!organizerId) {
      throw new NotFoundException('No encontramos la orden');
    }

    return this.getMercadoPagoPaymentsUseCase.executeForOrganizer(
      id,
      organizerId,
    );
  }

  @Post(':id/approve-bank-transfer')
  @ApiOperation({ summary: 'Approve a pending bank transfer order' })
  @ApiResponse({
    status: 200,
    description: 'Bank transfer order approved successfully',
    type: UpdateOrderResponseDto,
  })
  async approveBankTransfer(
    @Param('id') id: string,
    @CurrentUser() currentUser: RequestUser,
  ): Promise<UpdateOrderResponseDto> {
    const organizerId = resolveEffectiveOrganizerId(currentUser);

    if (!organizerId) {
      throw new NotFoundException('No encontramos la orden');
    }

    const order = await this.approveBankTransferUseCase.execute(
      id,
      organizerId,
    );

    return OrderSerializer.toUpdateResponseDto({
      message: 'Transferencia bancaria aprobada con éxito',
      order,
    });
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

  @Post('scanner')
  @ApiOperation({ summary: 'Scan order item QR code' })
  @ApiParam({
    name: 'activityId',
    description: 'Activity UUID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: 200,
    description: 'Order item scanned successfully',
    type: ScanOrderItemSuccessResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Order item already scanned or invalid QR data',
    type: ScanOrderItemErrorResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Order or order item not found' })
  async scanOrderItem(
    @Body() scanData: ScanOrderItemRequestDto,
    @CurrentUser() currentUser: RequestUser,
  ): Promise<ScanOrderItemSuccessResponseDto> {
    const organizerId = resolveEffectiveOrganizerId(currentUser);

    if (!organizerId) {
      throw new NotFoundException('No encontramos la orden');
    }

    return await this.scanOrderItemUseCase.execute(scanData, organizerId);
  }
}
