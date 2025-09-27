import { Injectable } from '@nestjs/common';
import { Order, OrderItem } from '@prisma/client';
import { PrismaService } from '@/prisma/prisma.service';
import { OrderRepositoryInterface } from '@/order/domain/interfaces/order.repository-interface';
import {
  OrderWithItems,
  FindOrdersOptions,
} from '@/order/application/types/order.types';

@Injectable()
export class OrderPrismaRepository extends OrderRepositoryInterface {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  async save(order: Partial<Order>): Promise<Order> {
    return this.prisma.order.create({
      data: {
        userId: order.userId!,
        amount: order.amount!,
        service: order.service || '',
        total: order.total!,
        date: order.date || new Date(),
        ambassadorId: order.ambassadorId,
      },
    });
  }

  async findById(id: string): Promise<OrderWithItems | null> {
    return this.prisma.order.findUnique({
      where: { id },
      include: {
        items: {
          include: {
            sellable: true,
          },
        },
        user: true,
        ambassador: true,
        payments: true,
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

    const where: any = {};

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

  async findByUserId(userId: string): Promise<OrderWithItems[]> {
    return this.prisma.order.findMany({
      where: { userId },
      include: {
        items: {
          include: {
            sellable: true,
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
    return this.prisma.orderItem.create({
      data: {
        orderId: orderItem.orderId!,
        sellableId: orderItem.sellableId!,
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
    return this.prisma.orderItem.update({
      where: { id },
      data: orderItem,
    });
  }

  async findOrderItems(orderId: string): Promise<OrderItem[]> {
    return this.prisma.orderItem.findMany({
      where: { orderId },
      include: {
        sellable: true,
      },
    });
  }
}
