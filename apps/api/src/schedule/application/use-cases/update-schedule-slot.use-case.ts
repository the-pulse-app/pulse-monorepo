import { Injectable, NotFoundException } from '@nestjs/common';
import { ScheduleRepositoryInterface } from '@/schedule/domain/interfaces/schedule.repository-interface';
import type { ScheduleSlot } from '@/schedule/domain/entities/schedule-slot.entity';

export interface UpdateScheduleSlotData {
  isActive?: boolean;
  maxOccupancy?: number;
  availableOccupancy?: number;
}

@Injectable()
export class UpdateScheduleSlotUseCase {
  constructor(
    private readonly scheduleRepository: ScheduleRepositoryInterface,
  ) {}

  async execute(
    slotId: string,
    data: UpdateScheduleSlotData,
  ): Promise<ScheduleSlot> {
    // Check if slot exists
    const existingSlot = await this.scheduleRepository.findSlotById(slotId);

    if (!existingSlot) {
      throw new NotFoundException('No encontramos el cupo horario');
    }

    // Update the slot
    const updatedSlot = await this.scheduleRepository.updateSlot(slotId, data);

    return updatedSlot;
  }
}
