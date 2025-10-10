import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import {
  ScheduleRepositoryInterface,
  ScheduleCreateData,
  ScheduleUpdateData,
} from '@/schedule/domain/interfaces/schedule.repository-interface';
import { Schedule } from '@/schedule/domain/entities/schedule.entity';
import { Schedule as PrismaSchedule } from '@prisma/client';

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
        startDate: data.startDate,
        endDate: data.endDate,
        occurrences: data.occurrences,
        recurrencePattern: data.recurrencePattern,
        recurrenceStart: data.recurrenceStart,
        recurrenceEnd: data.recurrenceEnd,
        recurrenceConfig: data.recurrenceConfig,
      },
    });

    return this.toDomainEntity(schedule);
  }

  async update(id: string, data: ScheduleUpdateData): Promise<Schedule> {
    const schedule = await this.prisma.schedule.update({
      where: { id },
      data: {
        name: data.name,
        description: data.description,
        startDate: data.startDate,
        endDate: data.endDate,
        occurrences: data.occurrences,
        recurrencePattern: data.recurrencePattern,
        recurrenceStart: data.recurrenceStart,
        recurrenceEnd: data.recurrenceEnd,
        recurrenceConfig: data.recurrenceConfig,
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
      throw new Error(`Schedule with id ${id} not found`);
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
      schedule.startDate || undefined,
      schedule.endDate || undefined,
      schedule.occurrences as any,
      schedule.recurrencePattern || undefined,
      schedule.recurrenceStart || undefined,
      schedule.recurrenceEnd || undefined,
      schedule.recurrenceConfig as any,
      schedule.createdAt,
      schedule.updatedAt,
    );
  }
}
