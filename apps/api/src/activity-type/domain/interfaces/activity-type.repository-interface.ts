import { Prisma, ActivityType } from '@prisma/client';

export abstract class ActivityTypeRepositoryInterface {
  abstract save(data: Prisma.ActivityTypeCreateInput): Promise<ActivityType>;
  abstract findById(id: string): Promise<ActivityType | null>;
  abstract findByName(name: string): Promise<ActivityType | null>;
  abstract findAll(): Promise<ActivityType[]>;
  abstract update(
    id: string,
    data: Prisma.ActivityTypeUpdateInput,
  ): Promise<ActivityType>;
  abstract delete(id: string): Promise<void>;
}
