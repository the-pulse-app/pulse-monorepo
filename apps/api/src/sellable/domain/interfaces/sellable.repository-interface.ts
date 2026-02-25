import { Sellable } from '@prisma/client';

export abstract class SellableRepositoryInterface {
  abstract findById(id: string): Promise<Sellable | null>;
  abstract findAll(): Promise<Sellable[]>;
  abstract findByActivityId(activityId: string): Promise<Sellable[]>;
  abstract create(
    data: Omit<Sellable, 'id' | 'createdAt' | 'updatedAt'>,
  ): Promise<Sellable>;
  abstract update(
    id: string,
    data: Partial<Omit<Sellable, 'id' | 'createdAt' | 'updatedAt'>>,
  ): Promise<Sellable>;
  abstract delete(id: string): Promise<void>;
  abstract findByIds(ids: string[]): Promise<Sellable[]>;
  abstract findByScheduleId(scheduleId: string): Promise<Sellable[]>;
  abstract findClaimableFreeByActivityId(
    activityId: string,
  ): Promise<Sellable | null>;
  abstract findWithOrderItems(
    id: string,
  ): Promise<{
    sellable: Sellable;
    hasSoldItems: boolean;
    hasOrderItems: boolean;
  }>;
}
