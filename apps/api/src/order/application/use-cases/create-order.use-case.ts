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
  Sellable,
  SellableType,
} from '@prisma/client';
import { ScheduleRepositoryInterface } from '@/schedule/domain/interfaces/schedule.repository-interface';
import { ActivityRepositoryInterface } from '@/activity/domain/interfaces/activity.repository-interface';
import type { AccountRepositoryInterface } from '@/accounts/domain/interfaces/account.repository-interface';
import { ServiceChargeService } from '@/service-charge/application/services/service-charge.service';
import { GetLedgerBalanceUseCase } from '@/ledger/application/use-cases/get-ledger-balance.use-case';
import { LedgerDomainService } from '@/ledger/domain/services/ledger.domain-service';
import { creditsToPesos } from '@/infrastructure/shared/credits.util';
import { OrderApprovedEmailService } from '@/order/application/services/order-approved-email.service';

@Injectable()
export class CreateOrderUseCase {
  constructor(
    private readonly orderDomainService: OrderDomainService,
    private readonly sellableDomainService: SellableDomainService,
    private readonly orderRepository: OrderRepositoryInterface,
    private readonly sellableRepository: SellableRepositoryInterface,
    private readonly paymentProcessorsService: PaymentProcessorsService,
    private readonly scheduleRepository: ScheduleRepositoryInterface,
    private readonly activityRepository: ActivityRepositoryInterface,
    private readonly serviceChargeService: ServiceChargeService,
    private readonly getLedgerBalanceUseCase: GetLedgerBalanceUseCase,
    private readonly ledgerDomainService: LedgerDomainService,
    private readonly orderApprovedEmailService: OrderApprovedEmailService,
    @Inject('AccountRepositoryInterface')
    private readonly accountRepository: AccountRepositoryInterface,
  ) {}

  async execute(
    createOrderDto: CreateOrderRequestDto & {
      userId: string;
      customerLedgerId?: string | null;
      customerCompanyId?: string | null;
    },
  ): Promise<CreateOrderResponse> {
    const {
      userId,
      subtotal: clientSubtotal,
      service: clientService,
      total: clientTotal,
      ambassadorId,
      items,
      paymentMethod,
      creditsUsed: requestedCreditsUsed,
      customerLedgerId,
      customerCompanyId,
    } = createOrderDto;

    const selectedMethod = paymentMethod ?? PaymentMethod.MERCADOPAGO;

    // Fetch sellables for validation
    const sellableIds = items.map((item) => item.sellableId);
    const sellables = await this.sellableRepository.findByIds(sellableIds);

    if (sellables.some((sellable) => sellable.isClaimableFree)) {
      throw new BadRequestException(
        'Los tickets gratuitos para reclamar se tienen que pedir desde su endpoint específico',
      );
    }

    const activityId = this.resolveActivityId(items, sellables);
    const scheduleValidation = await this.validateScheduleSelections(
      items,
      sellables,
      activityId,
    );

    // Validate sellable items availability and constraints
    const { isValid, reason } = this.sellableDomainService.validateOrderItems(
      items,
      sellables,
      {
        skipStockForSellableIds:
          scheduleValidation.scheduleBackedAccessSellableIds,
        skipQuantityRulesForSellableIds:
          scheduleValidation.scheduleBackedPackSellableIds,
      },
    );

    if (!isValid) {
      throw new BadRequestException(reason);
    }

    const total = this.calculateSubtotalFromItems(items, sellables);
    const creditsUsed = await this.resolveCreditsToUse({
      requestedCreditsUsed,
      customerLedgerId,
      total,
    });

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
    const externalTotal = Math.max(total - creditsToPesos(creditsUsed), 0);
    const orderChargeCalculation =
      await this.serviceChargeService.calculateFromTotalWithAppliedContext(
        activityId,
        total,
        selectedMethod,
      );
    const externalChargeCalculation =
      await this.serviceChargeService.calculateFromTotalWithAppliedContext(
        activityId,
        externalTotal,
        selectedMethod,
      );
    const subtotal = orderChargeCalculation.subtotal;
    const service = orderChargeCalculation.service;
    const externalSubtotal = externalChargeCalculation.subtotal;
    const externalService = externalChargeCalculation.service;
    const shouldAutoApproveOrder = externalTotal === 0;
    const orderStatus = shouldAutoApproveOrder
      ? OrderStatus.approved
      : OrderStatus.pending;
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
      creditsUsed,
      externalSubtotal,
      externalService,
      externalTotal,
      paymentMethod: selectedMethod as unknown as PrismaPaymentMethod,
    };

    // Validate basic order data
    const { canCreate, reason: orderReason } =
      this.orderDomainService.validateOrderCreation(orderData);

    if (!canCreate) {
      throw new BadRequestException(orderReason || 'No se pudo crear la orden');
    }

    let checkoutUrl: string | undefined;
    if (
      !shouldAutoApproveOrder &&
      selectedMethod !== PaymentMethod.BANK_TRANSFER
    ) {
      try {
        const paymentItems: PaymentItemPayload[] =
          creditsUsed > 0
            ? [
                {
                  id: 'external_balance',
                  title: `Saldo restante ${activity.title}`,
                  quantity: 1,
                  unitPrice: externalTotal,
                  currency: 'ARS',
                },
              ]
            : items.map((item) => {
                const sellable = sellables.find(
                  (s) => s.id === item.sellableId,
                );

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
          subtotal: externalSubtotal,
          service: externalService,
          total: externalTotal,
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
      const savedOrder = await this.orderRepository.saveWithItems({
        order: {
          ...orderData,
          paymentUrl: checkoutUrl,
          paymentAccountType,
          paymentAccountId: userAccount?.id,
        },
        items,
        redemptionEntry:
          creditsUsed > 0 && customerLedgerId
            ? {
                ledgerId: customerLedgerId,
                companyId: customerCompanyId ?? null,
                profileId: userId,
                amount: creditsUsed,
                metadata: {
                  paymentMethod: selectedMethod,
                  subtotal,
                  externalSubtotal,
                  externalService,
                  externalTotal,
                },
              }
            : undefined,
      });

      if (checkoutUrl) {
        savedOrder.paymentUrl = checkoutUrl;
      }

      if (shouldAutoApproveOrder) {
        savedOrder.status = orderStatus;
        savedOrder.paymentUrl = null;
        await this.orderApprovedEmailService.sendApprovedOrderEmails(
          savedOrder.id,
        );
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

  private resolveActivityId(items: OrderItemDto[], sellables: Sellable[]) {
    const activityIds = new Set<string>();

    for (const item of items) {
      const sellable = sellables.find(
        (candidate) => candidate.id === item.sellableId,
      );
      if (!sellable) {
        throw new BadRequestException(
          `No encontramos el ítem con ID ${item.sellableId}.`,
        );
      }
      activityIds.add(sellable.activityId);
    }

    if (activityIds.size !== 1) {
      throw new BadRequestException(
        'Todos los ítems de la orden tienen que pertenecer a la misma actividad',
      );
    }

    const activityId = get([...activityIds], '0', '');
    if (!activityId) {
      throw new BadRequestException('No encontramos la actividad');
    }

    return activityId;
  }

  private async validateScheduleSelections(
    items: OrderItemDto[],
    sellables: Sellable[],
    activityId: string,
  ): Promise<{
    scheduleBackedAccessSellableIds: Set<string>;
    scheduleBackedPackSellableIds: Set<string>;
  }> {
    const schedules =
      await this.scheduleRepository.findByActivityId(activityId);
    const slotsBySchedule = await Promise.all(
      schedules.map((schedule) =>
        this.scheduleRepository.findSlotsByScheduleId(schedule.id),
      ),
    );
    const now = new Date();
    const futureSlots = slotsBySchedule
      .flat()
      .filter((slot) => slot.startDate > now);
    const hasScheduleSlots = futureSlots.length > 0;
    const scheduleIds = new Set(schedules.map((schedule) => schedule.id));
    const futureSlotById = new Map(futureSlots.map((slot) => [slot.id, slot]));
    const quantityBySlotId = new Map<string, number>();
    const scheduleBackedAccessSellableIds = new Set<string>();
    const scheduleBackedPackSellableIds = new Set<string>();

    for (const item of items) {
      const sellable = sellables.find(
        (candidate) => candidate.id === item.sellableId,
      );
      if (!sellable) {
        continue;
      }

      const isScheduleBackedAccess =
        sellable.type === SellableType.access && hasScheduleSlots;

      if (!isScheduleBackedAccess) {
        if (item.scheduleSlotId) {
          throw new BadRequestException(
            `El ítem "${sellable.name}" no requiere horario.`,
          );
        }
        continue;
      }

      scheduleBackedAccessSellableIds.add(sellable.id);
      if (sellable.step > 1) {
        scheduleBackedPackSellableIds.add(sellable.id);
      }

      if (!item.scheduleSlotId) {
        continue;
      }

      if (sellable.step > 1) {
        throw new BadRequestException(
          `El pack "${sellable.name}" no puede elegir horario durante el checkout.`,
        );
      }

      const slot = futureSlotById.get(item.scheduleSlotId);
      if (!slot || !scheduleIds.has(slot.scheduleId)) {
        throw new BadRequestException(
          'Este cupo horario no pertenece a esta actividad',
        );
      }

      if (!slot.isActive) {
        throw new BadRequestException('Este cupo horario no está disponible');
      }

      quantityBySlotId.set(
        item.scheduleSlotId,
        (quantityBySlotId.get(item.scheduleSlotId) ?? 0) + item.quantity,
      );
    }

    for (const [slotId, requestedQuantity] of quantityBySlotId) {
      const slot = futureSlotById.get(slotId);
      if (!slot) {
        continue;
      }

      if (slot.availableOccupancy < requestedQuantity) {
        throw new BadRequestException(
          `No hay cupo suficiente para el horario seleccionado. Hay ${slot.availableOccupancy} disponible(s) y pediste ${requestedQuantity}.`,
        );
      }
    }

    return {
      scheduleBackedAccessSellableIds,
      scheduleBackedPackSellableIds,
    };
  }

  private async resolveCreditsToUse(params: {
    requestedCreditsUsed?: number;
    customerLedgerId?: string | null;
    total: number;
  }): Promise<number> {
    if (!params.requestedCreditsUsed) {
      return 0;
    }

    if (!params.customerLedgerId) {
      throw new BadRequestException(
        'Necesitás una billetera MOVE activa para pagar con créditos',
      );
    }

    const ledger = await this.getLedgerBalanceUseCase.execute(
      params.customerLedgerId,
    );
    return this.ledgerDomainService.validateCreditsUsage({
      requestedCreditsUsed: params.requestedCreditsUsed,
      customerLedgerId: params.customerLedgerId,
      availableBalance: Math.max(ledger.balance, 0),
      total: params.total,
    });
  }
}
