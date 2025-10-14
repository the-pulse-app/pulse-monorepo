import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { ScheduleRepositoryInterface } from '@/schedule/domain/interfaces/schedule.repository-interface';

@Injectable()
export class DeleteScheduleSlotUseCase {
  constructor(
    private readonly scheduleRepository: ScheduleRepositoryInterface,
  ) {}

  async execute(slotId: string): Promise<{ message: string }> {
    // Check if slot exists
    const existingSlot = await this.scheduleRepository.findSlotById(slotId);

    if (!existingSlot) {
      throw new NotFoundException('Schedule slot not found');
    }

    // Check if the slot has any orders
    const { hasOrderItems } =
      await this.scheduleRepository.findSlotWithOrderItems(slotId);

    if (hasOrderItems) {
      throw new ForbiddenException(
        'Cannot delete schedule slot with existing orders',
      );
    }

    // Delete the slot
    await this.scheduleRepository.deleteSlot(slotId);

    return {
      message: 'Schedule slot deleted successfully',
    };
  }
}
