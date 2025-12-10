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
  Headers,
  RawBodyRequest,
  Req,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
  ApiExcludeEndpoint,
} from '@nestjs/swagger';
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
import { MercadoPagoWebhookDto, WebhookResponseDto } from '@/order/presentation/dtos/webhook-mercadopago.dto';
import { MercadoPagoWebhookVerifierService } from '@/order/infrastructure/services/mercadopago-webhook-verifier.service';
import type { Request } from 'express';

@ApiTags('Orders')
@Controller('orders')
export class OrderController {
  private readonly logger = new Logger(OrderController.name);

  constructor(
    private readonly createOrderUseCase: CreateOrderUseCase,
    private readonly findOrderUseCase: FindOrderUseCase,
    private readonly processWebhookPaymentUseCase: ProcessWebhookPaymentUseCase,
    private readonly webhookVerifier: MercadoPagoWebhookVerifierService,
  ) {}

  @Post('webhooks/mercadopago')
  @HttpCode(HttpStatus.OK)
  @ApiExcludeEndpoint()
  async mercadoPagoWebhook(
    @Body() webhookData: any,
    @Headers() headers: Record<string, string>,
    @Req() req: RawBodyRequest<Request>,
  ): Promise<WebhookResponseDto> {
    this.logger.log('MercadoPago webhook received', {
      type: webhookData.type,
      action: webhookData.action,
      dataId: webhookData.data?.id
    });

    try {
      // Verify webhook signature
      const rawBody = req.rawBody ? req.rawBody.toString('utf8') : JSON.stringify(webhookData);
      const isSignatureValid = this.webhookVerifier.verifySignature(headers, rawBody);

      if (!isSignatureValid) {
        this.logger.warn('Webhook signature verification failed', {
          type: webhookData.type,
          dataId: webhookData.data?.id,
        });
        throw new BadRequestException('Invalid webhook signature');
      }

      // Validate timestamp if available in headers
      const xSignature = headers['x-signature'];
      if (xSignature) {
        const signatureParts = this.parseSignatureHeader(xSignature);
        if (signatureParts?.ts) {
          const isTimestampValid = this.webhookVerifier.validateTimestamp(signatureParts.ts);
          if (!isTimestampValid) {
            this.logger.warn('Webhook timestamp validation failed', {
              timestamp: signatureParts.ts,
            });
            throw new BadRequestException('Webhook timestamp outside acceptable range');
          }
        }
      }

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
          status: result.success ? 'ok' : 'error'
        };
      } else {
        this.logger.debug('Non-payment webhook ignored', webhookData);
        return {
          message: 'Webhook received but not processed (non-payment type)',
          status: 'ok'
        };
      }
    } catch (error) {
      this.logger.error('Error processing MercadoPago webhook', error);
      throw new BadRequestException('Error processing webhook');
    }
  }

  private parseSignatureHeader(xSignature: string): { ts: string; v1: string } | null {
    const parts = xSignature.split(',');
    const result: Partial<{ ts: string; v1: string }> = {};

    for (const part of parts) {
      const [key, value] = part.split('=');
      if (key && value) {
        if (key === 'ts' || key === 'v1') {
          result[key] = value;
        }
      }
    }

    return result.ts && result.v1 ? { ts: result.ts, v1: result.v1 } : null;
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
    const orders = await this.findOrderUseCase.findUserActivities(
      user.profiles.customer.id,
      type,
    );

    const response = UserActivitiesSerializer.toUserActivitiesResponse(orders);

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
    const orders = await this.findOrderUseCase.findByUserId(
      user.profiles.customer.id,
    );

    // Filter orders for the specific activity
    const activityOrders = orders.filter(
      (order) => order.activityId === activityId,
    );

    const response = OrderSerializer.toListResponseDto(activityOrders);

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

    // Ensure user can only access their own orders
    if (order.userId !== user.profiles.customer.id) {
      throw new BadRequestException('Access denied');
    }

    return OrderSerializer.toResponseDto(order);
  }
}
