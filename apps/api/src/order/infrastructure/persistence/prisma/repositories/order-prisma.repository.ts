import { Injectable } from '@nestjs/common';
import { Order, OrderItem, OrderStatus, Prisma } from '@prisma/client';
import { PrismaService } from '@/prisma/prisma.service';
import { OrderRepositoryInterface } from '@/order/domain/interfaces/order.repository-interface';
import {
  OrderWithItems,
  FindOrdersOptions,
  ActivityOrderAggregation,
  ActivityParticipantSummary,
  SoldQuantityBySellable,
} from '@/order/application/types/order.types';
import { OrderItemDto } from '@/order/presentation/dtos/create-order.dto';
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

  async save(order: Partial<Order>): Promise<Order> {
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
        paymentUrl: order.paymentUrl ?? null,
        paymentAccountType: order.paymentAccountType ?? 'platform',
        paymentAccountId: order.paymentAccountId ?? null,
      },
    });
  }

  async saveWithItems(
    order: Partial<Order>,
    items: OrderItemDto[],
  ): Promise<OrderWithItems> {
    return this.prisma.$transaction(async (tx) => {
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
          paymentUrl: order.paymentUrl ?? null,
          paymentAccountType: order.paymentAccountType ?? 'platform',
          paymentAccountId: order.paymentAccountId ?? null,
        },
        include: { activity: true },
      });

      // Create order items
      const orderItems = await Promise.all(
        items.map(async (item, index) => {
          const update = stockUpdates[index];
          const totalPrice = CurrencyService.multiplyCents(
            update.unitPrice,
            update.quantity,
          );

          return tx.orderItem.create({
            data: {
              orderId: createdOrder.id,
              activityId: order.activityId!,
              sellableId: update.sellableId,
              scheduleSlotId: item.scheduleSlotId || null,
              userId: order.userId!, // Set initial owner to order buyer
              quantity: update.quantity,
              unitPrice: update.unitPrice,
              totalPrice,
            } as any,
            include: {
              scheduleSlot: true,
            },
          });
        }),
      );

      // Return order with items
      return {
        ...createdOrder,
        items: orderItems,
      };
    });
  }

  async findById(id: string): Promise<OrderWithItems | null> {
    return this.prisma.order.findUnique({
      where: { id },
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
        paymentAccount: true,
      },
    });
  }

  async findAll(options: FindOrdersOptions = {}): Promise<OrderWithItems[]> {
    const {
      userId,

      startDate,
      endDate,
      page = 1,
      limit = 50,
    } = options;

    const where: Prisma.OrderWhereInput = {};

    if (userId) {
      where.userId = userId;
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
        activity: true,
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

  async findByUserIdAndActivityId(
    userId: string,
    activityId: string,
  ): Promise<OrderWithItems[]> {
    return this.prisma.order.findMany({
      where: {
        activityId,
        OR: [
          { userId },
          {
            items: {
              some: {
                userId,
              },
            },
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

  async findActivitiesByUserId(userId: string): Promise<OrderWithItems[]> {
    return this.prisma.order.findMany({
      where: {
        OR: [
          { userId },
          {
            items: {
              some: {
                userId,
              },
            },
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

    return this.prisma.order.findMany({
      where: {
        AND: [
          {
            OR: [
              { userId },
              {
                items: {
                  some: {
                    userId,
                  },
                },
              },
            ],
          },
          {
            OR: [
              {
                items: {
                  some: {
                    userId,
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
                        userId,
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

    return this.prisma.order.findMany({
      where: {
        AND: [
          {
            OR: [
              { userId },
              {
                items: {
                  some: {
                    userId,
                  },
                },
              },
            ],
          },
          {
            OR: [
              {
                AND: [
                  {
                    items: {
                      some: {
                        userId,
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
                        userId,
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
                        userId,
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
        userId: (orderItem as any).userId ?? null, // Current ticket owner
        quantity: orderItem.quantity!,
        unitPrice: orderItem.unitPrice!,
        totalPrice: orderItem.totalPrice!,
      } as any,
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

  async markTicketAsScanned(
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
        activity: true,
        user: true,
        ambassador: true,
        payments: true,
      },
    });
  }

  async findApprovedOrdersByActivityId(activityId: string) {
    return this.prisma.order.findMany({
      where: {
        activityId,
        status: 'approved',
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            avatar: true,
            userId: true,
          },
        },
        items: {
          include: {
            sellable: {
              select: {
                id: true,
                name: true,
                type: true,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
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
        COUNT(DISTINCT o.id) AS "orderCount",
        COALESCE(SUM(oi.total_price), 0) AS "totalSpent",
        MAX(o."createdAt") AS "lastOrderDate"
      FROM order_items oi
      INNER JOIN orders o ON o.id = oi.order_id
      INNER JOIN user_profiles up ON up.id = oi.user_id
      LEFT JOIN auth_users_view au ON au.id = up.user_id
      WHERE oi.activity_id = ${activityId}::uuid
        AND o.status = 'approved'
      GROUP BY oi.user_id, up.name, up.avatar, au.email
      ORDER BY "totalSpent" DESC
    `);

    if (!rows.length) return [];

    return rows.map((row) => ({
      id: row.userId,
      name: row.name,
      avatar: row.avatar,
      email: row.email,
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
}

