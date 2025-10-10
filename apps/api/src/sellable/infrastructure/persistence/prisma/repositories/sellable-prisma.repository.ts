import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import { SellableRepositoryInterface } from '@/sellable/domain/interfaces/sellable.repository-interface';
import { Sellable } from '@prisma/client';

@Injectable()
export class SellablePrismaRepository implements SellableRepositoryInterface {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: string): Promise<Sellable | null> {
    return await this.prisma.sellable.findUnique({
      where: { id },
    });
  }

  async findAll(): Promise<Sellable[]> {
    return await this.prisma.sellable.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async findByActivityId(activityId: string): Promise<Sellable[]> {
    return await this.prisma.sellable.findMany({
      where: { activityId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async create(
    data: Omit<Sellable, 'id' | 'createdAt' | 'updatedAt'>,
  ): Promise<Sellable> {
    return await this.prisma.sellable.create({
      data,
    });
  }

  async update(
    id: string,
    data: Partial<Omit<Sellable, 'id' | 'createdAt' | 'updatedAt'>>,
  ): Promise<Sellable> {
    return await this.prisma.sellable.update({
      where: { id },
      data,
    });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.sellable.delete({
      where: { id },
    });
  }

  async findByIds(ids: string[]): Promise<Sellable[]> {
    return this.prisma.sellable.findMany({
      where: {
        id: {
          in: ids,
        },
      },
    });
  }

  async findByScheduleId(scheduleId: string): Promise<Sellable[]> {
    return await this.prisma.sellable.findMany({
      where: { scheduleId },
      orderBy: { createdAt: 'desc' },
    });
  }
}
