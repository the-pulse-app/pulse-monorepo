import { ScheduleSlot } from '../entities/schedule-slot.entity';

export interface ScheduleSlotCreateData {
  scheduleId: string;
  startDate: Date;
  endDate: Date;
  isActive?: boolean;
}

export interface ScheduleSlotUpdateData {
  startDate?: Date;
  endDate?: Date;
  isActive?: boolean;
}

export abstract class ScheduleSlotRepositoryInterface {
  abstract findById(id: string): Promise<ScheduleSlot | null>;
  abstract findByScheduleId(scheduleId: string): Promise<ScheduleSlot[]>;
  abstract create(data: ScheduleSlotCreateData): Promise<ScheduleSlot>;
  abstract createMany(data: ScheduleSlotCreateData[]): Promise<ScheduleSlot[]>;
  abstract update(
    id: string,
    data: ScheduleSlotUpdateData,
  ): Promise<ScheduleSlot>;
  abstract delete(id: string): Promise<void>;
  abstract deleteByScheduleId(scheduleId: string): Promise<void>;
  abstract findWithOrderItems(
    id: string,
  ): Promise<{ slot: ScheduleSlot; hasOrderItems: boolean }>;
}
