import { Prisma } from '@prisma/client';

export interface ActivityFilters {
  organizerId?: string;
  categoryId?: string;
  categoryIds?: string[];
  activityTypeId?: string;
  activityTypeIds?: string[];
  status?: string;
  upcoming?: boolean;
  includeHidden?: boolean;
}

export type ActivityWithRelations = Prisma.ActivityGetPayload<{
  include: {
    organizer: {
      include: {
        organization: true;
      };
    };
    category: true;
    activityType: true;
    location: true;
    sellables: true;
    schedules: {
      include: {
        scheduleSlots: true;
      };
    };
  };
}>;

export type ActivitySellableWithAggregations =
  ActivityWithRelations['sellables'][number] & {
    soldQuantity?: number;
  };

export interface ActivityWithAggregations
  extends Omit<ActivityWithRelations, 'sellables'> {
  sellables: ActivitySellableWithAggregations[];
  _aggregations: {
    participantCount: number;
    totalRevenue: number;
    approvedOrdersCount: number;
    totalOrdersCount: number;
    occupationPercentage: number;
  };
}

export abstract class ActivityRepositoryInterface {
  abstract save(
    data: Prisma.ActivityCreateInput,
  ): Promise<ActivityWithRelations>;
  abstract findById(id: string): Promise<ActivityWithRelations | null>;
  abstract findByNormalizedTitle(
    normalizedTitle: string,
  ): Promise<ActivityWithRelations | null>;
  abstract findByReference(
    reference: string,
  ): Promise<ActivityWithRelations | null>;
  abstract findByOrganizer(
    organizerId: string,
  ): Promise<ActivityWithRelations[]>;
  abstract findByCategory(categoryId: string): Promise<ActivityWithRelations[]>;
  abstract findByActivityType(
    activityTypeId: string,
  ): Promise<ActivityWithRelations[]>;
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
  abstract findWithFilters(
    filters: ActivityFilters,
  ): Promise<ActivityWithRelations[]>;

  abstract countByOrganizerAndStatus(params: {
    organizerId?: string | null;
    status: string;
  }): Promise<number>;

  abstract findDuplicateByNormalizedTitle(params: {
    normalizedTitle: string;
    excludeId?: string;
  }): Promise<ActivityWithRelations | null>;

  abstract countByOrganizerAndStartDateRange(params: {
    organizerId?: string | null;
    startDateGte: Date;
    startDateLte: Date;
  }): Promise<number>;
}
