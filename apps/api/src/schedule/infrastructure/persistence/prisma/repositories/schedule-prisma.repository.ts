import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import {
  ScheduleRepositoryInterface,
  ScheduleCreateData,
  ScheduleUpdateData,
  ScheduleSlotUpdateData,
  ScheduleSlotCreateData,
} from '@/schedule/domain/interfaces/schedule.repository-interface';
import { Schedule } from '@/schedule/domain/entities/schedule.entity';
import {
  Schedule as PrismaSchedule,
  ScheduleSlot as PrismaScheduleSlot,
} from '@prisma/client';
import { ScheduleSlot } from '@/schedule/domain/entities/schedule-slot.entity';

@Injectable()
export class SchedulePrismaRepository implements ScheduleRepositoryInterface {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: string): Promise<Schedule | null> {
    const schedule = await this.prisma.schedule.findUnique({
      where: { id },
    });

    if (!schedule) return null;

    return this.toDomainEntity(schedule);
  }

  async findByActivityId(activityId: string): Promise<Schedule[]> {
    const schedules = await this.prisma.schedule.findMany({
      where: { activityId },
      orderBy: { createdAt: 'desc' },
    });

    return schedules.map((schedule) => this.toDomainEntity(schedule));
  }

  async create(data: ScheduleCreateData): Promise<Schedule> {
    const schedule = await this.prisma.schedule.create({
      data: {
        activityId: data.activityId,
        type: data.type,
        name: data.name,
        description: data.description,
        occurrences: data.occurrences,
        recurrencePattern: data.recurrencePattern,
        recurrenceStart: data.recurrenceStart,
        recurrenceEnd: data.recurrenceEnd,
        recurrenceConfig: data.recurrenceConfig,
        startDate: data.startDate,
        endDate: data.endDate,
      },
    });

    return this.toDomainEntity(schedule);
  }

  async update(id: string, data: ScheduleUpdateData): Promise<Schedule> {
    const schedule = await this.prisma.schedule.update({
      where: { id },
      data: {
        type: data.type,
        name: data.name,
        description: data.description,
        occurrences: data.occurrences,
        recurrencePattern: data.recurrencePattern,
        recurrenceStart: data.recurrenceStart,
        recurrenceEnd: data.recurrenceEnd,
        recurrenceConfig: data.recurrenceConfig,
        startDate: data.startDate,
        endDate: data.endDate,
      },
    });

    return this.toDomainEntity(schedule);
  }

  async delete(id: string): Promise<void> {
    await this.prisma.schedule.delete({
      where: { id },
    });
  }

  async findWithSoldItems(
    id: string,
  ): Promise<{ schedule: Schedule; hasSoldItems: boolean }> {
    const scheduleWithRelations = await this.prisma.schedule.findUnique({
      where: { id },
      include: {
        scheduleSlots: {
          include: {
            orderItems: true,
          },
        },
        sellables: {
          include: {
            orderItems: true,
          },
        },
      },
    });

    if (!scheduleWithRelations) {
      throw new Error(`No encontramos el horario con ID ${id}`);
    }

    const schedule = this.toDomainEntity(scheduleWithRelations);

    // Check if any schedule slots have order items or any sellables have order items
    const hasSoldItems =
      scheduleWithRelations.scheduleSlots.some(
        (slot) => slot.orderItems.length > 0,
      ) ||
      scheduleWithRelations.sellables.some(
        (sellable) => sellable.orderItems.length > 0,
      );

    return { schedule, hasSoldItems };
  }

  private toDomainEntity(schedule: PrismaSchedule): Schedule {
    return new Schedule(
      schedule.id,
      schedule.activityId,
      schedule.type,
      schedule.name || undefined,
      schedule.description || undefined,
      schedule.occurrences as any,
      schedule.recurrencePattern || undefined,
      schedule.recurrenceStart || undefined,
      schedule.recurrenceEnd || undefined,
      schedule.recurrenceConfig as any,
      schedule.startDate || undefined,
      schedule.endDate || undefined,
      schedule.createdAt,
      schedule.updatedAt,
    );
  }

  private toSlotDomainEntity(scheduleSlot: PrismaScheduleSlot): ScheduleSlot {
    return new ScheduleSlot(
      scheduleSlot.id,
      scheduleSlot.scheduleId,
      scheduleSlot.startDate,
      scheduleSlot.endDate,
      scheduleSlot.maxOccupancy,
      scheduleSlot.availableOccupancy,
      scheduleSlot.isActive,
    );
  }

  async findScheduleSlotsByIds(ids: string[]): Promise<ScheduleSlot[]> {
    const slots = await this.prisma.scheduleSlot.findMany({
      where: { id: { in: ids } },
    });

    return slots.map((slot) => this.toSlotDomainEntity(slot));
  }

  async findSlotsByScheduleId(scheduleId: string): Promise<ScheduleSlot[]> {
    const slots = await this.prisma.scheduleSlot.findMany({
      where: { scheduleId },
      orderBy: { startDate: 'asc' },
    });

    return slots.map((slot) => this.toSlotDomainEntity(slot));
  }

  async createSlots(data: ScheduleSlotCreateData[]): Promise<ScheduleSlot[]> {
    if (data.length === 0) {
      return [];
    }

    const scheduleIds = Array.from(
      new Set(data.map((slotData) => slotData.scheduleId)),
    );

    const created = await this.prisma.$transaction(async (tx) => {
      await tx.scheduleSlot.createMany({
        data: data.map((slotData) => ({
          scheduleId: slotData.scheduleId,
          startDate: slotData.startDate,
          endDate: slotData.endDate,
          maxOccupancy: slotData.maxOccupancy,
          availableOccupancy:
            slotData.availableOccupancy ?? slotData.maxOccupancy,
          isActive: slotData.isActive ?? true,
        })),
      });

      return tx.scheduleSlot.findMany({
        where: { scheduleId: { in: scheduleIds } },
        orderBy: { startDate: 'asc' },
      });
    });

    return created.map((slot) => this.toSlotDomainEntity(slot));
  }

  async deleteSlotsByScheduleId(scheduleId: string): Promise<void> {
    await this.prisma.scheduleSlot.deleteMany({
      where: { scheduleId },
    });
  }

  async findSlotById(slotId: string): Promise<ScheduleSlot | null> {
    const slot = await this.prisma.scheduleSlot.findUnique({
      where: { id: slotId },
    });

    if (!slot) return null;

    return this.toSlotDomainEntity(slot);
  }

  async updateSlot(
    slotId: string,
    data: ScheduleSlotUpdateData,
  ): Promise<ScheduleSlot> {
    const slot = await this.prisma.scheduleSlot.update({
      where: { id: slotId },
      data: {
        isActive: data.isActive,
        maxOccupancy: data.maxOccupancy,
        availableOccupancy: data.availableOccupancy,
      },
    });

    return this.toSlotDomainEntity(slot);
  }

  async deleteSlot(slotId: string): Promise<void> {
    await this.prisma.scheduleSlot.delete({
      where: { id: slotId },
    });
  }

  async findSlotWithOrderItems(
    slotId: string,
  ): Promise<{ slot: ScheduleSlot; hasOrderItems: boolean }> {
    const slotWithOrders = await this.prisma.scheduleSlot.findUnique({
      where: { id: slotId },
      include: {
        orderItems: true,
      },
    });

    if (!slotWithOrders) {
      throw new Error(`No encontramos el cupo horario con ID ${slotId}`);
    }

    const slot = this.toSlotDomainEntity(slotWithOrders);
    const hasOrderItems = slotWithOrders.orderItems.length > 0;

    return { slot, hasOrderItems };
  }
}
