import { Injectable, BadRequestException, Inject } from '@nestjs/common';
import { get } from 'lodash';
import { OrderDomainService } from '@/order/domain/services/order.domain-service';
import { OrderRepositoryInterface } from '@/order/domain/interfaces/order.repository-interface';
import { SellableDomainService } from '@/sellable/domain/services/sellable.domain-service';
import { SellableRepositoryInterface } from '@/sellable/domain/interfaces/sellable.repository-interface';
import {
  CreateOrderRequestDto,
  OrderItemDto,
} from '@/order/presentation/dtos/create-order.dto';
import { CreateOrderResponse } from '@/order/application/types/order.types';
import { PaymentProcessorsService } from '@/processors/application/services/payment-processors.service';
import { PaymentMethod } from '@/processors/domain/types/payment-method.type';
import {
  OrderPaymentPayload,
  PaymentItemPayload,
} from '@/processors/domain/types/payment.types';
import { v4 as uuid } from 'uuid';
import {
  OrderStatus,
  PaymentAccountType,
  PaymentMethod as PrismaPaymentMethod,
} from '@prisma/client';
import { ScheduleRepositoryInterface } from '@/schedule/domain/interfaces/schedule.repository-interface';
import { ScheduleDomainService } from '@/schedule/domain/services/schedule.domain-service';
import { ActivityRepositoryInterface } from '@/activity/domain/interfaces/activity.repository-interface';
import type { AccountRepositoryInterface } from '@/accounts/domain/interfaces/account.repository-interface';
import { ServiceChargeService } from '@/service-charge/application/services/service-charge.service';

@Injectable()
export class CreateOrderUseCase {
  constructor(
    private readonly orderDomainService: OrderDomainService,
    private readonly sellableDomainService: SellableDomainService,
    private readonly orderRepository: OrderRepositoryInterface,
    private readonly sellableRepository: SellableRepositoryInterface,
    private readonly paymentProcessorsService: PaymentProcessorsService,
    private readonly scheduleRepository: ScheduleRepositoryInterface,
    private readonly scheduleDomainService: ScheduleDomainService,
    private readonly activityRepository: ActivityRepositoryInterface,
    private readonly serviceChargeService: ServiceChargeService,
    @Inject('AccountRepositoryInterface')
    private readonly accountRepository: AccountRepositoryInterface,
  ) {}

  async execute(
    createOrderDto: CreateOrderRequestDto & { userId: string },
  ): Promise<CreateOrderResponse> {
    const {
      userId,
      subtotal: clientSubtotal,
      service: clientService,
      total: clientTotal,
      ambassadorId,
      items,
      paymentMethod,
    } = createOrderDto;

    const selectedMethod = paymentMethod ?? PaymentMethod.MERCADOPAGO;
    const shouldAutoApproveOrder = false; // Webhooks handle approval; keep orders pending until payment confirmation
    const orderStatus = shouldAutoApproveOrder
      ? OrderStatus.approved
      : OrderStatus.pending;

    // Fetch sellables for validation
    const sellableIds = items.map((item) => item.sellableId);
    const sellables = await this.sellableRepository.findByIds(sellableIds);

    if (sellables.some((sellable) => sellable.isClaimableFree)) {
      throw new BadRequestException(
        'Los tickets gratuitos para reclamar se tienen que pedir desde su endpoint específico',
      );
    }

    // Validate sellable items availability and constraints
    const { isValid, reason } = this.sellableDomainService.validateOrderItems(
      items,
      sellables,
    );

    if (!isValid) {
      throw new BadRequestException(reason);
    }

    const scheduleSlotIds = items
      .map((item) => item.scheduleSlotId)
      .filter((id) => id !== undefined);
    const scheduleSlots =
      await this.scheduleRepository.findScheduleSlotsByIds(scheduleSlotIds);

    const { isValid: isValidScheduleSlots, reason: reasonScheduleSlots } =
      this.scheduleDomainService.validateOrderItems(items, scheduleSlots);

    if (!isValidScheduleSlots) {
      throw new BadRequestException(reasonScheduleSlots);
    }

    const activityId = get(sellables, '0.activityId', '');
    if (!activityId) {
      throw new BadRequestException('No encontramos la actividad');
    }

    const subtotal = this.calculateSubtotalFromItems(items, sellables);

    // Get activity to determine organization and owner
    const activity = await this.activityRepository.findById(activityId);
    if (!activity) {
      throw new BadRequestException('No encontramos la actividad');
    }

    const organizationId = activity.organizerId; // In this case, organizerId is the user's profile id
    const activityOwnerId = activity.organizerId; // User ID of activity creator

    // Check if activity owner has linked MP account
    const userAccount =
      await this.accountRepository.findByUserId(activityOwnerId);
    const paymentAccountType: PaymentAccountType = userAccount
      ? 'linked'
      : 'platform';
    const chargeCalculation =
      await this.serviceChargeService.calculateFromSubtotalWithAppliedContext(
        activityId,
        subtotal,
        selectedMethod,
      );
    const service = chargeCalculation.service;
    const total = chargeCalculation.total;

    if (
      Math.abs(subtotal - clientSubtotal) > 1 ||
      Math.abs(service - clientService) > 1 ||
      Math.abs(total - clientTotal) > 1
    ) {
      console.warn('Order totals mismatch: using server-calculated amounts', {
        clientSubtotal,
        clientService,
        clientTotal,
        subtotal,
        service,
        total,
        userId,
        activityId,
      });
    }

    const externalReference = uuid();

    const orderData = {
      userId,
      activityId,
      subtotal,
      service,
      total,
      ambassadorId,
      externalReference,
      status: orderStatus,
      paymentMethod: selectedMethod as unknown as PrismaPaymentMethod,
    };

    // Validate basic order data
    const { canCreate, reason: orderReason } =
      this.orderDomainService.validateOrderCreation(orderData);

    if (!canCreate) {
      throw new BadRequestException(orderReason || 'No se pudo crear la orden');
    }

    let checkoutUrl: string | undefined;
    if (selectedMethod !== PaymentMethod.BANK_TRANSFER) {
      try {
        const paymentItems: PaymentItemPayload[] = items.map((item) => {
          const sellable = sellables.find((s) => s.id === item.sellableId);

          return {
            id: sellable!.id,
            title: sellable!.name,
            quantity: item.quantity,
            unitPrice: Number(sellable!.price),
            currency: 'ARS',
          };
        });

        const paymentPayload: OrderPaymentPayload = {
          userId,
          activityId,
          subtotal,
          service,
          total,
          ambassadorId,
          items: paymentItems,
          externalReference,
          currency: 'ARS',
          organizationId: organizationId,
          activityOwnerId: userAccount ? activityOwnerId : null, // null = use platform account
        };

        const paymentResult = await this.paymentProcessorsService.payWith(
          paymentPayload,
          selectedMethod,
        );
        checkoutUrl = paymentResult.checkoutUrl;
      } catch (error) {
        console.error('Error initiating payment checkout:', error);
        throw new BadRequestException(
          'No se pudo iniciar el checkout del pago',
        );
      }
    }

    // Save order with items (includes atomic stock updates)
    try {
      const savedOrder = await this.orderRepository.saveWithItems(
        {
          ...orderData,
          paymentUrl: checkoutUrl,
          paymentAccountType,
          paymentAccountId: userAccount?.id,
        },
        items,
      );

      if (checkoutUrl) {
        savedOrder.paymentUrl = checkoutUrl;
      }

      if (shouldAutoApproveOrder) {
        savedOrder.status = orderStatus;
        savedOrder.paymentUrl = null;
      }

      return {
        message: 'Orden creada con éxito',
        order: savedOrder,
      };
    } catch (error) {
      // Handle stock-related errors specifically
      if (error instanceof Error) {
        if (error.message.includes('Insufficient stock')) {
          throw new BadRequestException(error.message);
        }
        if (error.message.includes('not found')) {
          throw new BadRequestException(error.message);
        }
        // Handle optimistic locking conflicts (concurrent updates)
        if (error.message.includes('Record to update not found')) {
          throw new BadRequestException(
            'El stock cambió mientras procesábamos la orden. Intentá de nuevo.',
          );
        }
      }

      // Re-throw other errors
      throw error;
    }
  }

  private calculateSubtotalFromItems(
    items: OrderItemDto[],
    sellables: { id: string; price: number }[],
  ): number {
    return items.reduce((sum, item) => {
      const sellable = sellables.find(
        (candidate) => candidate.id === item.sellableId,
      );
      if (!sellable) {
        throw new BadRequestException(
          `No encontramos el ítem con ID ${item.sellableId}.`,
        );
      }

      return sum + Number(sellable.price) * item.quantity;
    }, 0);
  }
}
