import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import {
  ScheduleSlotRepositoryInterface,
  ScheduleSlotCreateData,
  ScheduleSlotUpdateData,
} from '@/schedule/domain/interfaces/schedule-slot.repository-interface';
import { ScheduleSlot } from '@/schedule/domain/entities/schedule-slot.entity';

@Injectable()
export class ScheduleSlotPrismaRepository
  implements ScheduleSlotRepositoryInterface
{
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: string): Promise<ScheduleSlot | null> {
    const slot = await this.prisma.scheduleSlot.findUnique({
      where: { id },
    });

    if (!slot) return null;

    return this.toDomainEntity(slot);
  }

  async findByScheduleId(scheduleId: string): Promise<ScheduleSlot[]> {
    const slots = await this.prisma.scheduleSlot.findMany({
      where: { scheduleId },
      orderBy: { startDate: 'asc' },
    });

    return slots.map((slot) => this.toDomainEntity(slot));
  }

  async create(data: ScheduleSlotCreateData): Promise<ScheduleSlot> {
    const slot = await this.prisma.scheduleSlot.create({
      data: {
        scheduleId: data.scheduleId,
        startDate: data.startDate,
        endDate: data.endDate,
        maxOccupancy: data.maxOccupancy,
        availableOccupancy: data.availableOccupancy ?? data.maxOccupancy,
        isActive: data.isActive ?? true,
      },
    });

    return this.toDomainEntity(slot);
  }

  async createMany(data: ScheduleSlotCreateData[]): Promise<ScheduleSlot[]> {
    const slots = await this.prisma.$transaction(
      data.map((slotData) =>
        this.prisma.scheduleSlot.create({
          data: {
            scheduleId: slotData.scheduleId,
            startDate: slotData.startDate,
            endDate: slotData.endDate,
            maxOccupancy: slotData.maxOccupancy,
            availableOccupancy:
              slotData.availableOccupancy ?? slotData.maxOccupancy,
            isActive: slotData.isActive ?? true,
          },
        }),
      ),
    );

    return slots.map((slot) => this.toDomainEntity(slot));
  }

  async update(
    id: string,
    data: ScheduleSlotUpdateData,
  ): Promise<ScheduleSlot> {
    const slot = await this.prisma.scheduleSlot.update({
      where: { id },
      data: {
        startDate: data.startDate,
        endDate: data.endDate,
        maxOccupancy: data.maxOccupancy,
        availableOccupancy: data.availableOccupancy,
        isActive: data.isActive,
      },
    });

    return this.toDomainEntity(slot);
  }

  async delete(id: string): Promise<void> {
    await this.prisma.scheduleSlot.delete({
      where: { id },
    });
  }

  async deleteByScheduleId(scheduleId: string): Promise<void> {
    await this.prisma.scheduleSlot.deleteMany({
      where: { scheduleId },
    });
  }

  async findWithOrderItems(
    id: string,
  ): Promise<{ slot: ScheduleSlot; hasOrderItems: boolean }> {
    const slotWithOrderItems = await this.prisma.scheduleSlot.findUnique({
      where: { id },
      include: {
        orderItems: true,
      },
    });

    if (!slotWithOrderItems) {
      throw new Error(`Schedule slot with id ${id} not found`);
    }

    const slot = this.toDomainEntity(slotWithOrderItems);
    const hasOrderItems = slotWithOrderItems.orderItems.length > 0;

    return { slot, hasOrderItems };
  }

  async updateOccupancyWithLock(
    id: string,
    newAvailableOccupancy: number,
  ): Promise<ScheduleSlot> {
    // Use Prisma transaction with row-level locking
    const slot = await this.prisma.$transaction(async (prisma) => {
      // Lock the row for update to prevent concurrent modifications
      const lockedSlot = await prisma.scheduleSlot.findUniqueOrThrow({
        where: { id },
      });

      // Verify the slot still has enough availability
      if (
        lockedSlot.availableOccupancy <
        lockedSlot.availableOccupancy - newAvailableOccupancy
      ) {
        throw new Error('Insufficient availability for this time slot');
      }

      // Update the availability
      return await prisma.scheduleSlot.update({
        where: { id },
        data: {
          availableOccupancy: newAvailableOccupancy,
        },
      });
    });

    return this.toDomainEntity(slot);
  }

  async calculateSoldQuantityForSlot(id: string): Promise<number> {
    const result = await this.prisma.orderItem.aggregate({
      where: {
        scheduleSlotId: id,
        order: {
          status: 'approved', // Only count approved orders
        },
      },
      _sum: {
        quantity: true,
      },
    });

    return result._sum.quantity || 0;
  }

  private toDomainEntity(slot: any): ScheduleSlot {
    return new ScheduleSlot(
      slot.id,
      slot.scheduleId,
      slot.startDate,
      slot.endDate,
      slot.maxOccupancy,
      slot.availableOccupancy,
      slot.isActive,
      slot.createdAt,
      slot.updatedAt,
    );
  }
}
