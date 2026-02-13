import {
  Controller,
  Post,
  Body,
  Get,
  Param,
  UseGuards,
  BadRequestException,
  Query,
  HttpCode,
  HttpStatus,
  Logger,
  Res,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
  ApiExcludeEndpoint,
} from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import { CreateOrderUseCase } from '@/order/application/use-cases/create-order.use-case';
import { FindOrderUseCase } from '@/order/application/use-cases/find-order.use-case';
import { ProcessWebhookPaymentUseCase } from '@/order/application/use-cases/process-webhook-payment.use-case';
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
import { WebhookResponseDto } from '@/order/presentation/dtos/webhook-mercadopago.dto';
import { OrderStatus } from '@prisma/client';
import type { Response } from 'express';
import type { OrderWithItems } from '@/order/application/types/order.types';

@ApiTags('Orders')
@Controller('orders')
export class OrderController {
  private readonly logger = new Logger(OrderController.name);

  constructor(
    private readonly createOrderUseCase: CreateOrderUseCase,
    private readonly findOrderUseCase: FindOrderUseCase,
    private readonly processWebhookPaymentUseCase: ProcessWebhookPaymentUseCase,
    private readonly configService: ConfigService,
  ) {}

  private filterOrderItemsForUser(
    order: OrderWithItems,
    userId: string,
  ): OrderWithItems {
    const items = (order.items ?? []).filter((item: any) => {
      if (item.userId) {
        return item.userId === userId;
      }
      return order.userId === userId;
    });

    return {
      ...order,
      items,
    };
  }

  @Post('webhooks/mercadopago')
  @HttpCode(HttpStatus.OK)
  @ApiExcludeEndpoint()
  async mercadoPagoWebhook(
    @Body() webhookData: any,
  ): Promise<WebhookResponseDto> {
    // TODO: remove after go-live (debug payload)

    console.log('MercadoPago webhook payload:', webhookData);
    this.logger.log('MercadoPago webhook received', {
      type: webhookData.type,
      action: webhookData.action,
      dataId: webhookData.data?.id,
    });

    try {
      // Only process payment-related webhooks
      if (webhookData.type === 'payment' && webhookData.data?.id) {
        const result = await this.processWebhookPaymentUseCase.execute(
          webhookData.data.id,
          webhookData.action,
          webhookData.type,
        );

        if (!result.success) {
          this.logger.warn('Webhook processing failed', {
            paymentId: webhookData.data.id,
            reason: result.message,
          });
        } else {
          this.logger.log('Webhook processed successfully', {
            paymentId: webhookData.data.id,
            orderId: result.orderId,
            orderStatus: result.orderStatus,
          });
        }

        return {
          message: result.message,
          status: result.success ? 'ok' : 'error',
        };
      } else {
        this.logger.debug('Non-payment webhook ignored', webhookData);
        return {
          message: 'Webhook received but not processed (non-payment type)',
          status: 'ok',
        };
      }
    } catch (error) {
      this.logger.error('Error processing MercadoPago webhook', error);
      throw new BadRequestException('Error processing webhook');
    }
  }

  @Get('payment/:status')
  @ApiExcludeEndpoint()
  async paymentReturn(
    @Param('status') status: 'success' | 'failure' | 'pending',
    @Query('payment_id') paymentId?: string,
    @Query('collection_id') collectionId?: string,
    @Query('type') type?: string,
    @Res({ passthrough: true }) res?: Response,
  ): Promise<{ status: string; message: string }> {
    if (!['success', 'failure', 'pending'].includes(status)) {
      throw new BadRequestException('Invalid payment status');
    }

    // TODO: remove after go-live (debug payload)

    console.log('MercadoPago return payload:', {
      status,
      paymentId,
      collectionId,
      type,
    });

    const resolvedPaymentId = paymentId || collectionId;

    if (!resolvedPaymentId) {
      throw new BadRequestException('Invalid payment ID');
    }

    const result = await this.processWebhookPaymentUseCase.execute(
      resolvedPaymentId,
      status,
      type ?? 'payment',
    );

    const appUrl = this.configService.getOrThrow<string>('APP_URL');

    if (appUrl && res) {
      const redirectUrl = new URL(result.orderId ? '/feedback' : '/', appUrl);
      redirectUrl.searchParams.set('status', status);
      if (result.orderId) {
        redirectUrl.searchParams.set('orderId', result.orderId);
      }
      res.redirect(302, redirectUrl.toString());
    }

    return {
      status,
      message: `MercadoPago payment ${status}`,
    };
  }

  @Post()
  @UseGuards(SupabaseAuthGuard)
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
  @UseGuards(SupabaseAuthGuard)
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
    const userId = user.profiles.customer.id;
    const orders = await this.findOrderUseCase.findUserActivities(
      userId,
      type,
    );

    const filteredOrders = orders
      .map((order) => this.filterOrderItemsForUser(order, userId))
      .filter((order) => (order.items?.length ?? 0) > 0);

    const response =
      UserActivitiesSerializer.toUserActivitiesResponse(filteredOrders);

    return response;
  }

  @Get('activity/:activityId')
  @UseGuards(SupabaseAuthGuard)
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
    const userId = user.profiles.customer.id;
    const activityOrders =
      await this.findOrderUseCase.findByUserIdAndActivityId(
        userId,
        activityId,
      );

    const filteredOrders = activityOrders
      .map((order) => this.filterOrderItemsForUser(order, userId))
      .filter((order) => (order.items?.length ?? 0) > 0);

    const response =
      OrderSerializer.toListResponseDto(filteredOrders);

    return response;
  }

  @Get(':id')
  @UseGuards(SupabaseAuthGuard)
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
    const userId = user.profiles.customer.id;
    const filteredOrder = this.filterOrderItemsForUser(order, userId);

    // Ensure user can only access their own orders
    if ((filteredOrder.items?.length ?? 0) === 0) {
      throw new BadRequestException('Access denied');
    }

    return OrderSerializer.toResponseDto(filteredOrder);
  }
}
