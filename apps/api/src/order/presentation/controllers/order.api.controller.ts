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
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
  ApiExcludeEndpoint,
  ApiBody,
  ApiConsumes,
} from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { ConfigService } from '@nestjs/config';
import { CreateOrderUseCase } from '@/order/application/use-cases/create-order.use-case';
import { FindOrderUseCase } from '@/order/application/use-cases/find-order.use-case';
import { ProcessWebhookPaymentUseCase } from '@/order/application/use-cases/process-webhook-payment.use-case';
import { ClaimFreeTicketUseCase } from '@/order/application/use-cases/claim-free-ticket.use-case';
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
import type { Response } from 'express';
import * as multer from 'multer';
import {
  ClaimFreeTicketRequestDto,
  ClaimFreeTicketStatusResponseDto,
} from '@/order/presentation/dtos/claim-free-ticket.dto';
import { UploadBankTransferReceiptUseCase } from '@/order/application/use-cases/upload-bank-transfer-receipt.use-case';
import { GetBankTransferReceiptUrlUseCase } from '@/order/application/use-cases/get-bank-transfer-receipt-url.use-case';
import {
  BankTransferReceiptUploadResponseDto,
  BankTransferSignedUrlResponseDto,
} from '@/order/presentation/dtos/bank-transfer.dto';

const storage = multer.memoryStorage();
const MAX_BYTES = 5 * 1024 * 1024;

interface MercadoPagoWebhookPayload {
  type?: string;
  action?: string;
  user_id?: string | number;
  data?: {
    id?: string;
  };
}

function imageFileFilter(
  _req: unknown,
  file: Express.Multer.File,
  cb: multer.FileFilterCallback,
) {
  if (!/^image\/(png|jpeg|jpg|webp|gif|avif)$/.test(file.mimetype)) {
    return cb(new BadRequestException('Solo se permiten archivos de imagen'));
  }
  cb(null, true);
}

@ApiTags('Orders')
@Controller('orders')
export class OrderController {
  private readonly logger = new Logger(OrderController.name);

  constructor(
    private readonly createOrderUseCase: CreateOrderUseCase,
    private readonly findOrderUseCase: FindOrderUseCase,
    private readonly processWebhookPaymentUseCase: ProcessWebhookPaymentUseCase,
    private readonly claimFreeTicketUseCase: ClaimFreeTicketUseCase,
    private readonly uploadBankTransferReceiptUseCase: UploadBankTransferReceiptUseCase,
    private readonly getBankTransferReceiptUrlUseCase: GetBankTransferReceiptUrlUseCase,
    private readonly configService: ConfigService,
  ) {}

  @Post('webhooks/mercadopago')
  @HttpCode(HttpStatus.OK)
  @ApiExcludeEndpoint()
  async mercadoPagoWebhook(
    @Body() webhookData: MercadoPagoWebhookPayload,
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
          webhookData.action ?? webhookData.type ?? '',
          webhookData.type ?? 'payment',
          {
            externalUserId: webhookData.user_id
              ? String(webhookData.user_id)
              : undefined,
          },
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
          message:
            'Webhook recibido pero no procesado porque no es de tipo pago',
          status: 'ok',
        };
      }
    } catch (error) {
      this.logger.error('Error processing MercadoPago webhook', error);
      throw new BadRequestException('No se pudo procesar el webhook');
    }
  }

  @Get('payment/:status')
  @ApiExcludeEndpoint()
  async paymentReturn(
    @Param('status') status: 'success' | 'failure' | 'pending',
    @Query('payment_id') paymentId?: string,
    @Query('collection_id') collectionId?: string,
    @Query('external_reference') externalReference?: string,
    @Query('organization_id') organizationId?: string,
    @Query('type') type?: string,
    @Res({ passthrough: true }) res?: Response,
  ): Promise<{ status: string; message: string } | void> {
    if (!['success', 'failure', 'pending'].includes(status)) {
      throw new BadRequestException('El estado del pago no es válido');
    }

    // TODO: remove after go-live (debug payload)

    console.log('MercadoPago return payload:', {
      status,
      paymentId,
      collectionId,
      externalReference,
      organizationId,
      type,
    });

    const resolvedPaymentId = paymentId || collectionId;

    if (!resolvedPaymentId) {
      throw new BadRequestException('El ID del pago no es válido');
    }

    const result = await this.processWebhookPaymentUseCase.execute(
      resolvedPaymentId,
      status,
      type ?? 'payment',
      {
        externalReference,
        organizationId,
      },
    );

    const appUrl = this.configService.getOrThrow<string>('APP_URL');

    if (appUrl && res) {
      const redirectUrl = new URL(result.orderId ? '/feedback' : '/', appUrl);
      redirectUrl.searchParams.set('status', status);
      if (result.orderId) {
        redirectUrl.searchParams.set('orderId', result.orderId);
      }
      res.redirect(302, redirectUrl.toString());
      return;
    }

    return {
      status,
      message: `Pago de MercadoPago ${status}`,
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
    const customerProfile = user.profiles.customer;
    const orderData: CreateOrderRequestDto & {
      userId: string;
      customerLedgerId?: string | null;
      customerCompanyId?: string | null;
    } = {
      ...createOrderDto,
      userId: customerProfile.id,
      customerLedgerId: customerProfile.unassignedAt
        ? null
        : (customerProfile.ledgerId ?? null),
      customerCompanyId: customerProfile.unassignedAt
        ? null
        : (customerProfile.companyId ?? null),
    };

    const result = await this.createOrderUseCase.execute(orderData);

    return OrderSerializer.toCreateResponseDto(result);
  }

  @Post(':id/bank-transfer-receipt')
  @UseGuards(SupabaseAuthGuard)
  @UseInterceptors(
    FileInterceptor('file', {
      storage,
      limits: { fileSize: MAX_BYTES },
      fileFilter: imageFileFilter,
    }),
  )
  @ApiOperation({ summary: 'Upload a bank transfer receipt for an order' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
        },
      },
      required: ['file'],
    },
  })
  @ApiResponse({
    status: 200,
    description: 'Receipt uploaded successfully',
    type: BankTransferReceiptUploadResponseDto,
  })
  async uploadBankTransferReceipt(
    @Param('id') id: string,
    @UploadedFile() file: Express.Multer.File,
    @CurrentUser() user: RequestUser,
  ): Promise<BankTransferReceiptUploadResponseDto> {
    if (!file) {
      throw new BadRequestException('El archivo es obligatorio');
    }

    const result = await this.uploadBankTransferReceiptUseCase.execute({
      orderId: id,
      customerId: user.profiles.customer.id,
      file,
    });

    return {
      message: result.message,
      order: OrderSerializer.toResponseDto(result.order),
    };
  }

  @Get(':id/bank-transfer-receipt-url')
  @UseGuards(SupabaseAuthGuard)
  @ApiOperation({ summary: 'Get signed URL for own bank transfer receipt' })
  @ApiResponse({
    status: 200,
    description: 'Signed URL generated successfully',
    type: BankTransferSignedUrlResponseDto,
  })
  async getBankTransferReceiptUrl(
    @Param('id') id: string,
    @CurrentUser() user: RequestUser,
  ): Promise<BankTransferSignedUrlResponseDto> {
    return this.getBankTransferReceiptUrlUseCase.executeForCustomer(
      id,
      user.profiles.customer.id,
    );
  }

  @Post('claim-free')
  @UseGuards(SupabaseAuthGuard)
  @ApiOperation({ summary: 'Claim free ticket for an event (one per user)' })
  @ApiResponse({
    status: 201,
    description: 'Free ticket claimed successfully',
    type: CreateOrderResponseDto,
  })
  async claimFreeTicket(
    @Body() dto: ClaimFreeTicketRequestDto,
    @CurrentUser() user: RequestUser,
  ): Promise<CreateOrderResponseDto> {
    const result = await this.claimFreeTicketUseCase.execute({
      userId: user.profiles.customer.id,
      sellableId: dto.sellableId,
      scheduleSlotId: dto.scheduleSlotId,
    });

    return OrderSerializer.toCreateResponseDto(result);
  }

  @Get('claim-free/activity/:activityId/status')
  @UseGuards(SupabaseAuthGuard)
  @ApiOperation({ summary: 'Get free-ticket claim status for current user' })
  @ApiResponse({
    status: 200,
    description: 'Claim status retrieved successfully',
    type: ClaimFreeTicketStatusResponseDto,
  })
  async getClaimFreeTicketStatus(
    @Param('activityId') activityId: string,
    @CurrentUser() user: RequestUser,
  ): Promise<ClaimFreeTicketStatusResponseDto> {
    return this.claimFreeTicketUseCase.getStatus({
      userId: user.profiles.customer.id,
      activityId,
    });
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
    const activityOrders =
      await this.findOrderUseCase.findByUserIdAndActivityId(
        user.profiles.customer.id,
        activityId,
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
    const requesterProfileId = user.profiles.customer.id;
    const requesterOwnsAnyItem = (order.items ?? []).some(
      (item) => item.userId === requesterProfileId,
    );

    // Allow order owner and users who currently own at least one transferred item
    if (order.userId !== requesterProfileId && !requesterOwnsAnyItem) {
      throw new BadRequestException(
        'No tenés permiso para acceder a esta orden',
      );
    }

    return OrderSerializer.toResponseDto(order);
  }
}
