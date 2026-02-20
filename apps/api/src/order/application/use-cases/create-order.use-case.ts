import { Injectable, BadRequestException, Inject } from '@nestjs/common';
import { get } from 'lodash';
import { OrderDomainService } from '@/order/domain/services/order.domain-service';
import { OrderRepositoryInterface } from '@/order/domain/interfaces/order.repository-interface';
import { SellableDomainService } from '@/sellable/domain/services/sellable.domain-service';
import { SellableRepositoryInterface } from '@/sellable/domain/interfaces/sellable.repository-interface';
import { CreateOrderRequestDto } from '@/order/presentation/dtos/create-order.dto';
import { CreateOrderResponse } from '@/order/application/types/order.types';
import { PaymentProcessorsService } from '@/processors/application/services/payment-processors.service';
import { PaymentMethod } from '@/processors/domain/types/payment-method.type';
import {
  OrderPaymentPayload,
  PaymentItemPayload,
} from '@/processors/domain/types/payment.types';
import { v4 as uuid } from 'uuid';
import { DiscountType, OrderStatus, PaymentAccountType } from '@prisma/client';
import { ScheduleRepositoryInterface } from '@/schedule/domain/interfaces/schedule.repository-interface';
import { ScheduleDomainService } from '@/schedule/domain/services/schedule.domain-service';
import { ActivityRepositoryInterface } from '@/activity/domain/interfaces/activity.repository-interface';
import type { AccountRepositoryInterface } from '@/accounts/domain/interfaces/account.repository-interface';
import { AmbassadorCodeRepositoryInterface } from '@/ambassador-codes/domain/interfaces/ambassador-code.repository-interface';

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
    private readonly ambassadorCodeRepository: AmbassadorCodeRepositoryInterface,
    @Inject('AccountRepositoryInterface')
    private readonly accountRepository: AccountRepositoryInterface,
  ) {}

  async execute(
    createOrderDto: CreateOrderRequestDto & { userId: string },
  ): Promise<CreateOrderResponse> {
    const {
      userId,
      ambassadorCodeId,
      items,
      paymentMethod,
    } = createOrderDto;
    const { ambassadorId } = createOrderDto;

    if (ambassadorId && !ambassadorCodeId) {
      throw new BadRequestException(
        'Ambassador ID requires a valid ambassador code',
      );
    }

    const selectedMethod = paymentMethod ?? PaymentMethod.MERCADOPAGO;
    const shouldAutoApproveOrder = false; // Webhooks handle approval; keep orders pending until payment confirmation
    const orderStatus = shouldAutoApproveOrder
      ? OrderStatus.approved
      : OrderStatus.pending;

    // Fetch sellables for validation
    const sellableIds = items.map((item) => item.sellableId);
    const sellables = await this.sellableRepository.findByIds(sellableIds);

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

    const calculation = this.orderDomainService.calculateOrderFromItems(
      items,
      sellables,
    );

    const activityId = get(sellables, '0.activityId', '');

    // Get activity to determine organization and owner
    const activity = await this.activityRepository.findById(activityId);
    if (!activity) {
      throw new BadRequestException('Activity not found');
    }

    const organizationId = activity.organizerId; // In this case, organizerId is the user's profile id
    const activityOwnerId = activity.organizerId; // User ID of activity creator

    // Check if activity owner has linked MP account
    const userAccount =
      await this.accountRepository.findByUserId(activityOwnerId);
    const paymentAccountType: PaymentAccountType = userAccount
      ? 'linked'
      : 'platform';

    const externalReference = uuid();

    let resolvedAmbassadorId: string | undefined;
    let resolvedAmbassadorCodeId = ambassadorCodeId;
    let discountAmount = 0;

    if (ambassadorCodeId) {
      const code = await this.ambassadorCodeRepository.findById(
        ambassadorCodeId,
      );

      if (!code) {
        throw new BadRequestException('Ambassador code not found');
      }

      if (code.activityId !== activityId) {
        throw new BadRequestException('Ambassador code does not match activity');
      }

      if (!code.isActive || code.invalidatedAt) {
        throw new BadRequestException('Ambassador code is inactive');
      }

      const expiresAt = code.expiresAt;
      if (expiresAt && expiresAt.getTime() <= Date.now()) {
        throw new BadRequestException('Ambassador code is expired');
      }

      resolvedAmbassadorId = code.ambassadorId;
      resolvedAmbassadorCodeId = code.id;

      if (code.discountType === DiscountType.percent) {
        const percent = Math.max(0, Math.min(100, code.discountValue ?? 0));
        discountAmount = Math.round((calculation.subtotal * percent) / 100);
      } else if (code.discountType === DiscountType.flat) {
        discountAmount = Math.max(0, code.discountValue ?? 0);
      }
    }

    const discountedSubtotal = Math.max(0, calculation.subtotal - discountAmount);
    const recalculatedService = Math.round(discountedSubtotal * 0.15);
    const recalculatedTotal = discountedSubtotal + recalculatedService;

    const orderData = {
      userId,
      activityId,
      subtotal: discountedSubtotal,
      service: recalculatedService,
      total: recalculatedTotal,
      ambassadorId: resolvedAmbassadorId,
      ambassadorCodeId: resolvedAmbassadorCodeId,
      discountAmount,
      externalReference,
      status: orderStatus,
    };

    // Validate basic order data
    const { canCreate, reason: orderReason } =
      this.orderDomainService.validateOrderCreation(orderData);

    if (!canCreate) {
      throw new BadRequestException(orderReason || 'Order cannot be created');
    }

    let checkoutUrl: string | undefined;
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
        subtotal: discountedSubtotal,
        service: recalculatedService,
        total: recalculatedTotal,
        ambassadorId: resolvedAmbassadorId,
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
      throw new BadRequestException('Unable to initiate payment checkout');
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
        message: 'Order created successfully',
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
            'Stock levels changed during order processing. Please try again.',
          );
        }
      }

      // Re-throw other errors
      throw error;
    }
  }
}
