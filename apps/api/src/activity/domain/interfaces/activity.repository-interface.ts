import { Prisma, Activity } from '@prisma/client';

export abstract class ActivityRepositoryInterface {
  abstract save(data: Prisma.ActivityCreateInput): Promise<Activity>;
  abstract findById(id: string): Promise<Activity | null>;
  abstract findByOrganizer(organizerId: string): Promise<Activity[]>;
  abstract findByCategory(categoryId: string): Promise<Activity[]>;
  abstract findByStatus(status: string): Promise<Activity[]>;
  abstract findAll(): Promise<Activity[]>;
  abstract update(
    id: string,
    data: Prisma.ActivityUpdateInput,
  ): Promise<Activity>;
  abstract delete(id: string): Promise<void>;
  abstract findByDateRange(startDate: Date, endDate: Date): Promise<Activity[]>;
  abstract findUpcoming(): Promise<Activity[]>;
}
