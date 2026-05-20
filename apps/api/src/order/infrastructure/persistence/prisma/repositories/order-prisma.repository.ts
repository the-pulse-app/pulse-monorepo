import { Injectable } from '@nestjs/common';
import {
  DocumentType,
  GenderType,
  LedgerEntryType,
  Order,
  OrderItem,
  OrderStatus,
  ProfileCompletionStatus,
  Prisma,
} from '@prisma/client';
import { PrismaService } from '@/prisma/prisma.service';
import { OrderRepositoryInterface } from '@/order/domain/interfaces/order.repository-interface';
import {
  OrderWithItems,
  FindOrdersOptions,
  ActivityOrderAggregation,
  ActivityParticipantSummary,
  SoldQuantityBySellable,
  FindOrganizerOrdersFilters,
  OrganizerOrdersPaginatedResult,
  SaveOrderWithItemsParams,
  OrderWritePayload,
  OrderRecord,
} from '@/order/application/types/order.types';
import { CurrencyService } from '@/infrastructure/shared/currency.service';
import { SellableStockService } from '@/sellable/application/services/sellable-stock.service';

@Injectable()
export class OrderPrismaRepository extends OrderRepositoryInterface {
  constructor(
    private readonly prisma: PrismaService,
    private readonly sellableStockService: SellableStockService,
  ) {
    super();
  }

  async save(order: OrderWritePayload): Promise<OrderRecord> {
    return this.prisma.order.create({
      data: {
        userId: order.userId!,
        activityId: order.activityId!,
        externalReference: order.externalReference ?? undefined,
        subtotal: order.subtotal!,
        status: order.status ?? OrderStatus.pending,
        service: order.service!,
        total: order.total!,
        ambassadorId: order.ambassadorId,
        creditsUsed: order.creditsUsed ?? 0,
        externalSubtotal: order.externalSubtotal ?? order.subtotal!,
        externalService: order.externalService ?? order.service!,
        externalTotal: order.externalTotal ?? order.total!,
        paymentUrl: order.paymentUrl ?? null,
        paymentMethod: order.paymentMethod ?? 'mercadopago',
        paymentAccountType: order.paymentAccountType ?? 'platform',
        paymentAccountId: order.paymentAccountId ?? null,
        bankTransferReceiptPath: order.bankTransferReceiptPath ?? null,
        bankTransferReceiptUploadedAt:
          order.bankTransferReceiptUploadedAt ?? null,
        bankTransferApprovedAt: order.bankTransferApprovedAt ?? null,
      } as any,
    }) as Promise<OrderRecord>;
  }

  async saveWithItems(
    params: SaveOrderWithItemsParams,
  ): Promise<OrderWithItems> {
    const { order, items, redemptionEntry } = params;

    return this.prisma.$transaction(
      async (tx) => {
        // Reserve stock for all sellables atomically
        // This will fail if there's insufficient stock or concurrent updates
        const stockUpdates = await this.sellableStockService.reserveStock(
          items,
          tx,
        );

        // Create the order only after successful stock updates
        const createdOrder = await tx.order.create({
          data: {
            userId: order.userId!,
            activityId: order.activityId!,
            externalReference: order.externalReference ?? undefined,
            subtotal: order.subtotal!,
            status: order.status ?? OrderStatus.pending,
            service: order.service!,
            total: order.total!,
            ambassadorId: order.ambassadorId,
            creditsUsed: order.creditsUsed ?? 0,
            externalSubtotal: order.externalSubtotal ?? order.subtotal!,
            externalService: order.externalService ?? order.service!,
            externalTotal: order.externalTotal ?? order.total!,
            paymentUrl: order.paymentUrl ?? null,
            paymentMethod: order.paymentMethod ?? 'mercadopago',
            paymentAccountType: order.paymentAccountType ?? 'platform',
            paymentAccountId: order.paymentAccountId ?? null,
            bankTransferReceiptPath: order.bankTransferReceiptPath ?? null,
            bankTransferReceiptUploadedAt:
              order.bankTransferReceiptUploadedAt ?? null,
            bankTransferApprovedAt: order.bankTransferApprovedAt ?? null,
          } as any,
          include: { activity: true },
        });

        await tx.orderItem.createMany({
          data: items.map((item, index) => {
            const update = stockUpdates[index];
            const totalPrice = CurrencyService.multiplyCents(
              update.unitPrice,
              update.quantity,
            );

            return {
              orderId: createdOrder.id,
              activityId: order.activityId!,
              sellableId: update.sellableId,
              scheduleSlotId: item.scheduleSlotId || null,
              userId: order.userId!, // Set initial owner to order buyer
              quantity: update.quantity,
              unitPrice: update.unitPrice,
              totalPrice,
            };
          }),
        });

        const orderItems = await tx.orderItem.findMany({
          where: {
            orderId: createdOrder.id,
          },
          include: {
            scheduleSlot: true,
          },
        });

        if (redemptionEntry && redemptionEntry.amount > 0) {
          await tx.ledgerEntry.create({
            data: {
              ledgerId: redemptionEntry.ledgerId,
              companyId: redemptionEntry.companyId ?? null,
              profileId: redemptionEntry.profileId ?? null,
              type: LedgerEntryType.redemption,
              amount: redemptionEntry.amount,
              referenceType: 'order',
              referenceId: createdOrder.id,
              metadata: {
                ...(redemptionEntry.metadata ?? {}),
                orderId: createdOrder.id,
              } as Prisma.InputJsonValue,
            },
          });
        }

        // Return order with items
        return {
          ...(createdOrder as OrderRecord),
          items: orderItems,
        };
      },
      {
        maxWait: 10000,
        timeout: 15000,
      },
    );
  }

  async findById(id: string): Promise<OrderWithItems | null> {
    return this.prisma.order.findUnique({
      where: { id },
      include: {
        items: {
          include: {
            sellable: true,
            scheduleSlot: true,
            scanner: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
        activity: {
          include: {
            category: true,
            location: true,
            organizer: {
              include: {
                organization: true,
              },
            },
          },
        },
        user: {
          include: {
            user: {
              select: {
                id: true,
                email: true,
              },
            },
          },
        },
        ambassador: {
          select: {
            id: true,
            name: true,
          },
        },
        payments: true,
        paymentAccount: true,
      },
    });
  }

  async findByIdForOrganizer(
    orderId: string,
    organizerId: string,
  ): Promise<OrderWithItems | null> {
    return this.prisma.order.findFirst({
      where: {
        id: orderId,
        activity: {
          organizerId,
        },
      },
      include: {
        items: {
          include: {
            sellable: true,
            scheduleSlot: true,
            scanner: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
        activity: {
          include: {
            category: true,
            location: true,
          },
        },
        user: {
          include: {
            user: {
              select: {
                id: true,
                email: true,
              },
            },
          },
        },
        ambassador: {
          select: {
            id: true,
            name: true,
          },
        },
        payments: true,
        paymentAccount: true,
      },
    });
  }

  async findAll(options: FindOrdersOptions = {}): Promise<OrderWithItems[]> {
    const {
      userId,
      status,
      startDate,
      endDate,
      page = 1,
      limit = 50,
    } = options;

    const where: Prisma.OrderWhereInput = {};

    if (userId) {
      where.userId = userId;
    }
    if (status) {
      where.status = status as OrderStatus;
    }

    if (startDate || endDate) {
      where.date = {};
      if (startDate) {
        where.date.gte = startDate;
      }
      if (endDate) {
        where.date.lte = endDate;
      }
    }

    return this.prisma.order.findMany({
      where,
      include: {
        items: {
          include: {
            sellable: true,
            scheduleSlot: true,
          },
        },
        activity: {
          include: {
            organizer: {
              include: {
                organization: true,
              },
            },
          },
        },
        user: true,
        ambassador: true,
        payments: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
      skip: (page - 1) * limit,
      take: limit,
    });
  }

  async findByOrganizerPaginated(
    filters: FindOrganizerOrdersFilters,
  ): Promise<OrganizerOrdersPaginatedResult> {
    const page = Math.max(1, filters.page ?? 1);
    const limit = Math.min(100, Math.max(1, filters.limit ?? 20));
    const sortBy = filters.sortBy ?? 'createdAt';
    const sortDir = filters.sortDir ?? 'desc';

    const where: Prisma.OrderWhereInput = {};

    if (filters.organizerId) {
      where.activity = {
        organizerId: filters.organizerId,
      };
    }

    if (filters.status?.length) {
      where.status = { in: filters.status };
    }

    if (filters.activityId) {
      where.activityId = filters.activityId;
    }

    if (filters.startDate || filters.endDate) {
      where.date = {};
      if (filters.startDate) where.date.gte = filters.startDate;
      if (filters.endDate) where.date.lte = filters.endDate;
    }

    const search = filters.search?.trim();
    if (search) {
      const uuidRegex =
        /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
      const orConditions: Prisma.OrderWhereInput[] = [
        { activity: { title: { contains: search, mode: 'insensitive' } } },
        { user: { name: { contains: search, mode: 'insensitive' } } },
        {
          user: {
            user: {
              email: {
                contains: search,
                mode: 'insensitive',
              },
            },
          },
        },
      ];

      if (uuidRegex.test(search)) {
        orConditions.push({ id: search }, { externalReference: search });
      }

      where.OR = orConditions;
    }

    const [rows, total, groupedStatus, approvedRevenue] = await Promise.all([
      this.prisma.order.findMany({
        where,
        include: {
          items: {
            include: {
              sellable: true,
              scheduleSlot: true,
            },
          },
          activity: {
            include: {
              category: true,
              location: true,
            },
          },
          user: {
            include: {
              user: {
                select: {
                  id: true,
                  email: true,
                },
              },
            },
          },
          ambassador: {
            select: {
              id: true,
              name: true,
            },
          },
          payments: true,
          paymentAccount: true,
        },
        orderBy: { [sortBy]: sortDir },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.order.count({ where }),
      this.prisma.order.groupBy({
        by: ['status'],
        where,
        _count: {
          status: true,
        },
      }),
      this.prisma.order.aggregate({
        where: {
          ...where,
          status: 'approved',
        },
        _sum: {
          total: true,
        },
      }),
    ]);

    const countsByStatus = new Map(
      groupedStatus.map((row) => [row.status, row._count.status]),
    );

    return {
      rows,
      total,
      page,
      limit,
      summary: {
        totalOrders: total,
        approvedCount: countsByStatus.get('approved') ?? 0,
        pendingCount: countsByStatus.get('pending') ?? 0,
        cancelledCount: countsByStatus.get('cancelled') ?? 0,
        rejectedCount: countsByStatus.get('rejected') ?? 0,
        totalRevenueApprovedCents: approvedRevenue._sum.total ?? 0,
      },
    };
  }

  async findByUserId(userId: string): Promise<OrderWithItems[]> {
    return this.prisma.order.findMany({
      where: { userId },
      include: {
        items: {
          include: {
            sellable: true,
            scheduleSlot: true,
          },
        },
        activity: {
          include: {
            organizer: {
              include: {
                organization: true,
              },
            },
          },
        },
        user: true,
        ambassador: true,
        payments: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findByUserIdAndActivityId(
    userId: string,
    activityId: string,
  ): Promise<OrderWithItems[]> {
    return this.prisma.order.findMany({
      where: { userId, activityId },
      include: {
        items: {
          include: {
            sellable: true,
            scheduleSlot: true,
          },
        },
        activity: true,
        user: true,
        ambassador: true,
        payments: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async hasApprovedClaimableFreeOrderByUserAndActivity(
    userId: string,
    activityId: string,
  ): Promise<boolean> {
    const existing = await this.prisma.order.findFirst({
      where: {
        userId,
        activityId,
        status: 'approved',
        items: {
          some: {
            sellable: {
              isClaimableFree: true,
            },
          },
        },
      },
      select: { id: true },
    });

    return Boolean(existing);
  }

  async findActivitiesByUserId(userId: string): Promise<OrderWithItems[]> {
    const ownershipWhere = this.buildOwnedOrdersWhere(userId);

    return this.prisma.order.findMany({
      where: ownershipWhere,
      include: {
        items: {
          include: {
            sellable: true,
            scheduleSlot: true,
          },
        },
        activity: {
          include: {
            category: true,
            location: true,
            organizer: {
              include: {
                organization: true,
              },
            },
          },
        },
        user: true,
        ambassador: true,
        payments: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findUpcomingActivitiesByUserId(
    userId: string,
  ): Promise<OrderWithItems[]> {
    const now = new Date();
    const ownershipWhere = this.buildOwnedOrdersWhere(userId);

    return this.prisma.order.findMany({
      where: {
        ...ownershipWhere,
        OR: [
          {
            status: 'pending',
          },
          {
            items: {
              some: {
                scheduleSlot: {
                  startDate: {
                    gt: now,
                  },
                },
              },
            },
          },
          {
            AND: [
              {
                items: {
                  none: {
                    scheduleSlot: {
                      isNot: null,
                    },
                  },
                },
              },
              {
                activity: {
                  startDate: {
                    gte: now,
                  },
                },
              },
            ],
          },
        ],
      },
      include: {
        items: {
          include: {
            sellable: true,
            scheduleSlot: true,
          },
        },
        activity: {
          include: {
            category: true,
            location: true,
            organizer: {
              include: {
                organization: true,
              },
            },
          },
        },
        user: true,
        ambassador: true,
        payments: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findPastActivitiesByUserId(userId: string): Promise<OrderWithItems[]> {
    const now = new Date();
    const ownershipWhere = this.buildOwnedOrdersWhere(userId);

    return this.prisma.order.findMany({
      where: {
        ...ownershipWhere,
        status: {
          not: 'pending',
        },
        OR: [
          {
            AND: [
              {
                items: {
                  some: {
                    scheduleSlot: {
                      endDate: {
                        lt: now,
                      },
                    },
                  },
                },
              },
              {
                items: {
                  none: {
                    scheduleSlot: {
                      startDate: {
                        gt: now,
                      },
                    },
                  },
                },
              },
            ],
          },
          {
            AND: [
              {
                items: {
                  none: {
                    scheduleSlot: {
                      isNot: null,
                    },
                  },
                },
              },
              {
                OR: [
                  {
                    activity: {
                      startDate: {
                        lte: now,
                      },
                    },
                  },
                  {
                    activity: {
                      startDate: undefined,
                    },
                  },
                ],
              },
            ],
          },
        ],
      },
      include: {
        items: {
          include: {
            sellable: true,
            scheduleSlot: true,
          },
        },
        activity: {
          include: {
            category: true,
            location: true,
            organizer: {
              include: {
                organization: true,
              },
            },
          },
        },
        user: true,
        ambassador: true,
        payments: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  private buildOwnedOrdersWhere(userId: string): Prisma.OrderWhereInput {
    return {
      OR: [
        {
          items: {
            some: {
              userId,
            },
          },
        },
        {
          AND: [
            { userId },
            {
              items: {
                some: {
                  userId: null,
                },
              },
            },
          ],
        },
      ],
    };
  }

  async update(id: string, order: Partial<Order>): Promise<Order> {
    return this.prisma.order.update({
      where: { id },
      data: order,
    });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.order.delete({
      where: { id },
    });
  }

  async addOrderItem(orderItem: Partial<OrderItem>): Promise<OrderItem> {
    return await this.prisma.orderItem.create({
      data: {
        orderId: orderItem.orderId!,
        activityId: orderItem.activityId!,
        sellableId: orderItem.sellableId!,
        userId: orderItem.userId ?? null, // Current order item owner
        quantity: orderItem.quantity!,
        unitPrice: orderItem.unitPrice!,
        totalPrice: orderItem.totalPrice!,
      },
    });
  }

  async removeOrderItem(id: string): Promise<void> {
    await this.prisma.orderItem.delete({
      where: { id },
    });
  }

  async updateOrderItem(
    id: string,
    orderItem: Partial<OrderItem>,
  ): Promise<OrderItem> {
    return await this.prisma.orderItem.update({
      where: { id },
      data: orderItem,
    });
  }

  async findOrderItems(orderId: string): Promise<OrderItem[]> {
    return await this.prisma.orderItem.findMany({
      where: { orderId },
      include: {
        sellable: true,
      },
    });
  }

  async findOrderItemById(id: string): Promise<OrderItem | null> {
    return await this.prisma.orderItem.findUnique({
      where: { id },
    });
  }

  async findOrderItemTransferLogs(orderItemId: string) {
    return await this.prisma.orderItemTransferLog.findMany({
      where: { orderItemId },
      orderBy: { createdAt: 'asc' },
      select: {
        id: true,
        fromUserId: true,
        toUserId: true,
        createdAt: true,
      },
    });
  }

  async transferOrderItemOwnership(params: {
    orderItemId: string;
    requesterUserId: string;
    recipientUserId: string;
  }) {
    const { orderItemId, requesterUserId, recipientUserId } = params;

    return this.prisma.$transaction(async (tx) => {
      const requesterProfile = await tx.userProfile.findUnique({
        where: { id: requesterUserId },
        select: { name: true },
      });

      const orderItem = await tx.orderItem.findUnique({
        where: { id: orderItemId },
        select: {
          id: true,
          userId: true,
          scannedAt: true,
        },
      });

      if (!orderItem) {
        return { status: 'not_found' as const };
      }

      if (orderItem.userId !== requesterUserId) {
        return { status: 'not_owner' as const };
      }

      if (orderItem.scannedAt) {
        return { status: 'scanned' as const };
      }

      const updated = await tx.orderItem.updateMany({
        where: {
          id: orderItemId,
          userId: requesterUserId,
          scannedAt: null,
        },
        data: {
          userId: recipientUserId,
          receivedFromName: requesterProfile?.name ?? null,
        },
      });

      if (updated.count !== 1) {
        return { status: 'update_failed' as const };
      }

      const transferLog = await tx.orderItemTransferLog.create({
        data: {
          orderItemId,
          fromUserId: requesterUserId,
          toUserId: recipientUserId,
        },
        select: {
          createdAt: true,
        },
      });

      return {
        status: 'ok' as const,
        transferredAt: transferLog.createdAt,
      };
    });
  }

  async findOrderItemsByUserId(userId: string) {
    return await this.prisma.orderItem.findMany({
      where: {
        AND: [
          {
            OR: [
              { userId },
              {
                userId: null,
                order: {
                  userId,
                },
              },
            ],
          },
          {
            order: {
              status: 'approved',
            },
          },
        ],
      },
      include: {
        sellable: true,
        scheduleSlot: true,
        activity: {
          include: {
            schedules: {
              include: {
                scheduleSlots: true,
              },
            },
          },
        },
        order: {
          select: {
            userId: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findOrderItemsByUserIdAndActivityId(
    userId: string,
    activityId: string,
  ) {
    return await this.prisma.orderItem.findMany({
      where: {
        activityId,
        AND: [
          {
            OR: [
              {
                order: {
                  userId,
                },
              },
              {
                userId,
              },
              {
                userId: null,
                order: {
                  userId,
                },
              },
            ],
          },
          {
            order: {
              status: 'approved',
            },
          },
        ],
      },
      include: {
        sellable: true,
        scheduleSlot: true,
        activity: {
          include: {
            schedules: {
              include: {
                scheduleSlots: true,
              },
            },
          },
        },
        order: {
          select: {
            userId: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async assignScheduleSlotToOrderItem(params: {
    orderItemId: string;
    scheduleSlotId: string;
    activityId: string;
    quantity: number;
  }) {
    const { orderItemId, scheduleSlotId, activityId, quantity } = params;

    try {
      return await this.prisma.$transaction(async (tx) => {
        const now = new Date();

        const slotUpdate = await tx.scheduleSlot.updateMany({
          where: {
            id: scheduleSlotId,
            availableOccupancy: { gte: quantity },
            isActive: true,
            startDate: { gt: now },
            schedule: {
              activityId,
            },
          },
          data: {
            availableOccupancy: { decrement: quantity },
          },
        });

        if (slotUpdate.count === 0) {
          return { status: 'insufficient_capacity' as const };
        }

        const itemUpdate = await tx.orderItem.updateMany({
          where: {
            id: orderItemId,
            activityId,
            scheduleSlotId: null,
            scannedAt: null,
          },
          data: {
            scheduleSlotId,
          },
        });

        if (itemUpdate.count === 0) {
          throw new Error('ORDER_ITEM_SCHEDULE_ASSIGNMENT_FAILED');
        }

        const updatedItem = await tx.orderItem.findUniqueOrThrow({
          where: { id: orderItemId },
          include: {
            sellable: true,
            scheduleSlot: true,
            activity: {
              include: {
                schedules: {
                  include: {
                    scheduleSlots: true,
                  },
                },
              },
            },
            order: {
              select: {
                userId: true,
              },
            },
          },
        });

        return {
          status: 'ok' as const,
          item: updatedItem,
        };
      });
    } catch (error) {
      if (
        error instanceof Error &&
        error.message === 'ORDER_ITEM_SCHEDULE_ASSIGNMENT_FAILED'
      ) {
        return { status: 'update_failed' as const };
      }

      throw error;
    }
  }

  async findOrderItemScheduleAssignmentContext(params: {
    orderItemId: string;
    scheduleSlotId: string;
  }) {
    const [orderItem, scheduleSlot] = await Promise.all([
      this.prisma.orderItem.findUnique({
        where: { id: params.orderItemId },
        include: {
          order: {
            select: {
              userId: true,
              status: true,
            },
          },
          sellable: {
            select: {
              type: true,
            },
          },
        },
      }),
      this.prisma.scheduleSlot.findUnique({
        where: { id: params.scheduleSlotId },
        include: {
          schedule: {
            select: {
              activityId: true,
            },
          },
        },
      }),
    ]);

    return { orderItem, scheduleSlot };
  }

  async markOrderItemAsScanned(
    orderItemId: string,
    scannerId: string,
  ): Promise<OrderItem> {
    return await this.prisma.orderItem.update({
      where: { id: orderItemId },
      data: {
        scannedAt: new Date(),
        scannedBy: scannerId,
      },
      include: {
        sellable: true,
        order: true,
        activity: true,
        scanner: true,
      },
    });
  }

  async findByExternalReference(
    externalReference: string,
  ): Promise<OrderWithItems | null> {
    return this.prisma.order.findUnique({
      where: { externalReference },
      include: {
        items: {
          include: {
            sellable: true,
            scheduleSlot: true,
          },
        },
        activity: {
          include: {
            organizer: {
              include: {
                organization: true,
              },
            },
          },
        },
        user: true,
        ambassador: true,
        payments: true,
      },
    });
  }

  async findActivityParticipants(
    activityId: string,
  ): Promise<ActivityParticipantSummary[]> {
    const rows = await this.prisma.$queryRaw<
      Array<{
        userId: string;
        name: string | null;
        avatar: string | null;
        email: string | null;
        firstName: string | null;
        lastName: string | null;
        phone: string | null;
        documentType: DocumentType | null;
        documentNumber: string | null;
        dni: string | null;
        birthDate: Date | null;
        gender: GenderType | null;
        emergencyContactName: string | null;
        emergencyContactRelationship: string | null;
        emergencyContactPhone: string | null;
        emergencyContactStatus: ProfileCompletionStatus | null;
        medicalCertificateStatus: ProfileCompletionStatus | null;
        medicalCertificateUploadedAt: Date | null;
        orderCount: bigint;
        totalSpent: bigint | null;
        lastOrderDate: Date | null;
      }>
    >(Prisma.sql`
      SELECT
        oi.user_id AS "userId",
        up.name AS "name",
        up.avatar AS "avatar",
        au.email AS "email",
        up.first_name AS "firstName",
        up.last_name AS "lastName",
        up.phone AS "phone",
        up.document_type AS "documentType",
        up.document_number AS "documentNumber",
        up.dni AS "dni",
        up.birth_date AS "birthDate",
        up.gender AS "gender",
        up.emergency_contact_name AS "emergencyContactName",
        up.emergency_contact_relationship AS "emergencyContactRelationship",
        up.emergency_contact_phone AS "emergencyContactPhone",
        up.emergency_contact_status AS "emergencyContactStatus",
        up.medical_certificate_status AS "medicalCertificateStatus",
        up.medical_certificate_uploaded_at AS "medicalCertificateUploadedAt",
        COUNT(DISTINCT oi.id) AS "orderCount",
        COALESCE(SUM(s.price), 0) AS "totalSpent",
        MAX(o."createdAt") AS "lastOrderDate"
      FROM order_items oi
      INNER JOIN orders o ON o.id = oi.order_id
      INNER JOIN user_profiles up ON up.id = oi.user_id
      INNER JOIN sellables s ON s.id = oi.sellable_id
      LEFT JOIN auth_users_view au ON au.id = up.user_id
      WHERE oi.activity_id = ${activityId}::uuid
        AND o.status = 'approved'
      GROUP BY
        oi.user_id,
        up.name,
        up.avatar,
        au.email,
        up.first_name,
        up.last_name,
        up.phone,
        up.document_type,
        up.document_number,
        up.dni,
        up.birth_date,
        up.gender,
        up.emergency_contact_name,
        up.emergency_contact_relationship,
        up.emergency_contact_phone,
        up.emergency_contact_status,
        up.medical_certificate_status,
        up.medical_certificate_uploaded_at
      ORDER BY "totalSpent" DESC
    `);

    if (!rows.length) return [];

    return rows.map((row) => ({
      id: row.userId,
      name: row.name,
      avatar: row.avatar,
      email: row.email,
      firstName: row.firstName,
      lastName: row.lastName,
      phone: row.phone,
      documentType: row.documentType,
      documentNumber: row.documentNumber,
      dni: row.dni,
      birthDate: row.birthDate,
      gender: row.gender,
      emergencyContactName: row.emergencyContactName,
      emergencyContactRelationship: row.emergencyContactRelationship,
      emergencyContactPhone: row.emergencyContactPhone,
      emergencyContactStatus: row.emergencyContactStatus,
      medicalCertificateStatus: row.medicalCertificateStatus,
      medicalCertificateUploadedAt: row.medicalCertificateUploadedAt,
      orderCount: Number(row.orderCount || 0),
      totalSpent: Number(row.totalSpent || 0),
      lastOrderDate: row.lastOrderDate,
    }));
  }

  async getAggregationsForActivities(
    activityIds: string[],
  ): Promise<ActivityOrderAggregation[]> {
    if (activityIds.length === 0) return [];

    const activityIdParams = activityIds.map((id) => Prisma.sql`${id}::uuid`);

    const rows = await this.prisma.$queryRaw<
      Array<{
        activityId: string;
        totalOrdersCount: bigint;
        approvedOrdersCount: bigint;
        totalRevenue: bigint;
        participantCount: bigint;
      }>
    >(Prisma.sql`
      SELECT
        o.activity_id AS "activityId",
        COUNT(o.id) AS "totalOrdersCount",
        COUNT(o.id) FILTER (WHERE o.status = 'approved') AS "approvedOrdersCount",
        COALESCE(SUM(o.total) FILTER (WHERE o.status = 'approved'), 0) AS "totalRevenue",
        COUNT(DISTINCT o.user_id) FILTER (WHERE o.status = 'approved') AS "participantCount"
      FROM orders o
      WHERE o.activity_id IN (${Prisma.join(activityIdParams)})
      GROUP BY o.activity_id
    `);

    const rowMap = new Map(rows.map((row) => [row.activityId, row]));

    return activityIds.map((activityId) => {
      const row = rowMap.get(activityId);
      return {
        activityId,
        totalOrdersCount: Number(row?.totalOrdersCount || 0),
        approvedOrdersCount: Number(row?.approvedOrdersCount || 0),
        totalRevenue: Number(row?.totalRevenue || 0),
        participantCount: Number(row?.participantCount || 0),
      };
    });
  }

  async getSoldQuantitiesBySellableIds(
    sellableIds: string[],
  ): Promise<SoldQuantityBySellable[]> {
    if (sellableIds.length === 0) return [];

    const soldQuantities = await this.prisma.orderItem.groupBy({
      by: ['sellableId'],
      where: {
        sellableId: {
          in: sellableIds,
        },
        order: {
          status: 'approved',
        },
      },
      _sum: {
        quantity: true,
      },
    });

    return soldQuantities.map((sq) => ({
      sellableId: sq.sellableId,
      soldQuantity: sq._sum.quantity || 0,
    }));
  }

  async getApprovedRevenueTotalCents(params: {
    organizerId?: string | null;
  }): Promise<number> {
    const organizerId = params.organizerId ?? null;

    const result = await this.prisma.order.aggregate({
      where: {
        status: 'approved',
        ...(organizerId ? { activity: { organizerId } } : {}),
      },
      _sum: { total: true },
    });

    return result._sum.total ?? 0;
  }

  async countDistinctApprovedParticipants(params: {
    organizerId?: string | null;
  }): Promise<number> {
    const organizerId = params.organizerId ?? null;

    const rows = await this.prisma.order.findMany({
      where: {
        status: 'approved',
        ...(organizerId ? { activity: { organizerId } } : {}),
      },
      select: { userId: true },
      distinct: ['userId'],
    });

    return rows.length;
  }
}
