import { Injectable, NotFoundException } from '@nestjs/common';
import { ScheduleRepositoryInterface } from '@/schedule/domain/interfaces/schedule.repository-interface';
import { ScheduleSlotRepositoryInterface } from '@/schedule/domain/interfaces/schedule-slot.repository-interface';
import { Schedule } from '@/schedule/domain/entities/schedule.entity';
import { ScheduleSlot } from '@/schedule/domain/entities/schedule-slot.entity';

export interface ScheduleWithSlots {
  schedule: Schedule;
  slots: ScheduleSlot[];
}

@Injectable()
export class FindScheduleUseCase {
  constructor(
    private readonly scheduleRepository: ScheduleRepositoryInterface,
    private readonly scheduleSlotRepository: ScheduleSlotRepositoryInterface,
  ) {}

  async findById(id: string): Promise<ScheduleWithSlots> {
    const schedule = await this.scheduleRepository.findById(id);

    if (!schedule) {
      throw new NotFoundException('Schedule not found');
    }

    const slots = await this.scheduleSlotRepository.findByScheduleId(id);

    return {
      schedule,
      slots,
    };
  }

  async findByActivityId(activityId: string): Promise<ScheduleWithSlots[]> {
    const schedules =
      await this.scheduleRepository.findByActivityId(activityId);

    const schedulesWithSlots = await Promise.all(
      schedules.map(async (schedule) => {
        const slots = await this.scheduleSlotRepository.findByScheduleId(
          schedule.id,
        );
        return {
          schedule,
          slots,
        };
      }),
    );

    return schedulesWithSlots;
  }
}
