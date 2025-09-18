import { Prisma } from '@prisma/client';

// Define Activity with relations using Prisma's type utilities
export type ActivityWithRelations = Prisma.ActivityGetPayload<{
  include: {
    organizer: true;
    category: true;
    location: true;
    sellables: true;
  };
}>;

export abstract class ActivityRepositoryInterface {
  abstract save(
    data: Prisma.ActivityCreateInput,
  ): Promise<ActivityWithRelations>;
  abstract findById(id: string): Promise<ActivityWithRelations | null>;
  abstract findByOrganizer(
    organizerId: string,
  ): Promise<ActivityWithRelations[]>;
  abstract findByCategory(categoryId: string): Promise<ActivityWithRelations[]>;
  abstract findByStatus(status: string): Promise<ActivityWithRelations[]>;
  abstract findAll(): Promise<ActivityWithRelations[]>;
  abstract update(
    id: string,
    data: Prisma.ActivityUpdateInput,
  ): Promise<ActivityWithRelations>;
  abstract delete(id: string): Promise<void>;
  abstract findByDateRange(
    startDate: Date,
    endDate: Date,
  ): Promise<ActivityWithRelations[]>;
  abstract findUpcoming(
    highlighted?: boolean,
  ): Promise<ActivityWithRelations[]>;
}
