import { Prisma } from '@prisma/client';

export interface ActivityFilters {
  organizerId?: string;
  categoryId?: string;
  activityTypeId?: string;
  status?: string;
  upcoming?: boolean;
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

export interface ActivityWithAggregations extends ActivityWithRelations {
  _aggregations: {
    participantCount: number;
    totalRevenue: number;
    approvedOrdersCount: number;
    totalOrdersCount: number;
    occupationPercentage: number;
  };
}

export type ActivityOrderWithDetails = Prisma.OrderGetPayload<{
  include: {
    user: {
      select: {
        id: true;
        name: true;
        avatar: true;
        userId: true;
      };
    };
    items: {
      include: {
        sellable: {
          select: {
            id: true;
            name: true;
            type: true;
          };
        };
      };
    };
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

  abstract findByOrganizerWithAggregations(
    organizerId: string,
  ): Promise<ActivityWithAggregations[]>;
  abstract findAllWithAggregations(): Promise<ActivityWithAggregations[]>;
  abstract findByIdWithAggregations(
    id: string,
  ): Promise<ActivityWithAggregations | null>;
  abstract findActivityOrders(
    activityId: string,
  ): Promise<ActivityOrderWithDetails[]>;
  abstract findActivityParticipants(activityId: string): Promise<
    Array<{
      id: string;
      name: string | null;
      avatar: string | null;
      email: string | null;
      orderCount: number;
      totalSpent: number;
      lastOrderDate: Date | null;
    }>
  >;
}
