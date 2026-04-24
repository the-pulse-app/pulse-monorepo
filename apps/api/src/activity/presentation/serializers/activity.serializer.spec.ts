import { ActivityAdminSerializer } from '@/activity/presentation/serializers/activity-admin.serializer';
import { ActivitySerializer } from '@/activity/presentation/serializers/activity.serializer';
import {
  ActivityWithAggregations,
  ActivityWithRelations,
} from '@/activity/domain/interfaces/activity.repository-interface';
import { Prisma } from '@prisma/client';

describe('ActivitySerializer', () => {
  const now = new Date('2026-04-20T12:00:00.000Z');

  beforeEach(() => {
    jest.useFakeTimers().setSystemTime(now);
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('omits past schedules and past slots from public responses', () => {
    const activity = buildActivity();

    const response = ActivitySerializer.toResponseDto(activity);

    expect(response.startDate).toEqual(new Date('2026-04-22T18:00:00.000Z'));
    expect(response.schedules).toHaveLength(1);
    expect(response.schedules?.[0]?.id).toBe('mixed-schedule');
    expect(response.schedules?.[0]?.slots).toHaveLength(1);
    expect(response.schedules?.[0]?.slots[0]?.id).toBe('future-slot');
  });

  it('preserves past schedules for admin responses', () => {
    const activity = buildActivityWithAggregations();

    const response = ActivityAdminSerializer.toAdminResponseDto(activity);

    expect(response.schedules).toHaveLength(2);
    expect(response.schedules?.[0]?.slots).toHaveLength(1);
    expect(response.schedules?.[1]?.slots).toHaveLength(2);
  });
});

function buildActivity(): ActivityWithRelations {
  return {
    id: 'activity-1',
    organizerId: 'organizer-1',
    categoryId: 'category-1',
    activityTypeId: 'activity-type-1',
    title: 'Evento',
    date: new Date('2026-04-20T00:00:00.000Z'),
    description: 'Descripcion',
    banner: null,
    images: [],
    locationName: 'Buenos Aires',
    startDate: new Date('2026-04-19T10:00:00.000Z'),
    endDate: new Date('2026-04-22T21:00:00.000Z'),
    duration: null,
    requiresDocumentation: false,
    requiredItems: null,
    includedItems: null,
    status: 'active',
    badge: null,
    createdAt: new Date('2026-04-01T00:00:00.000Z'),
    updatedAt: new Date('2026-04-02T00:00:00.000Z'),
    highlighted: false,
    isHidden: false,
    organizer: {
      id: 'organizer-1',
      type: 'organizer',
      name: 'Pulse',
      avatar: null,
      organization: null,
    },
    category: {
      id: 'category-1',
      name: 'Categoria',
    },
    activityType: {
      id: 'activity-type-1',
      name: 'Tipo',
    },
    location: null,
    sellables: [
      {
        id: 'sellable-1',
        activityId: 'activity-1',
        type: 'access',
        name: 'Entrada general',
        description: null,
        image: null,
        price: new Prisma.Decimal(100),
        quantity: 10,
        availableAmount: 10,
        minQuantity: 1,
        maxQuantity: 5,
        step: 1,
        transferable: true,
        visible: true,
        createdAt: new Date('2026-04-01T00:00:00.000Z'),
        updatedAt: new Date('2026-04-02T00:00:00.000Z'),
        linkedToSchedules: true,
        isClaimableFree: false,
        scheduleId: null,
      },
    ],
    schedules: [
      {
        id: 'past-schedule',
        activityId: 'activity-1',
        type: 'multiple',
        name: 'Pasado',
        description: null,
        startDate: new Date('2026-04-18T18:00:00.000Z'),
        endDate: new Date('2026-04-18T20:00:00.000Z'),
        occurrences: null,
        recurrencePattern: null,
        recurrenceStart: null,
        recurrenceEnd: null,
        recurrenceConfig: null,
        createdAt: new Date('2026-04-01T00:00:00.000Z'),
        updatedAt: new Date('2026-04-02T00:00:00.000Z'),
        scheduleSlots: [
          {
            id: 'past-only-slot',
            scheduleId: 'past-schedule',
            startDate: new Date('2026-04-18T18:00:00.000Z'),
            endDate: new Date('2026-04-18T20:00:00.000Z'),
            maxOccupancy: 10,
            availableOccupancy: 5,
            isActive: true,
            createdAt: new Date('2026-04-01T00:00:00.000Z'),
            updatedAt: new Date('2026-04-02T00:00:00.000Z'),
          },
        ],
      },
      {
        id: 'mixed-schedule',
        activityId: 'activity-1',
        type: 'multiple',
        name: 'Mixto',
        description: null,
        startDate: new Date('2026-04-19T18:00:00.000Z'),
        endDate: new Date('2026-04-22T20:00:00.000Z'),
        occurrences: null,
        recurrencePattern: null,
        recurrenceStart: null,
        recurrenceEnd: null,
        recurrenceConfig: null,
        createdAt: new Date('2026-04-01T00:00:00.000Z'),
        updatedAt: new Date('2026-04-02T00:00:00.000Z'),
        scheduleSlots: [
          {
            id: 'past-slot',
            scheduleId: 'mixed-schedule',
            startDate: new Date('2026-04-19T18:00:00.000Z'),
            endDate: new Date('2026-04-19T20:00:00.000Z'),
            maxOccupancy: 10,
            availableOccupancy: 5,
            isActive: true,
            createdAt: new Date('2026-04-01T00:00:00.000Z'),
            updatedAt: new Date('2026-04-02T00:00:00.000Z'),
          },
          {
            id: 'future-slot',
            scheduleId: 'mixed-schedule',
            startDate: new Date('2026-04-22T18:00:00.000Z'),
            endDate: new Date('2026-04-22T20:00:00.000Z'),
            maxOccupancy: 10,
            availableOccupancy: 5,
            isActive: true,
            createdAt: new Date('2026-04-01T00:00:00.000Z'),
            updatedAt: new Date('2026-04-02T00:00:00.000Z'),
          },
        ],
      },
    ],
  } as ActivityWithRelations;
}

function buildActivityWithAggregations(): ActivityWithAggregations {
  return {
    ...buildActivity(),
    _aggregations: {
      participantCount: 0,
      totalRevenue: 0,
      approvedOrdersCount: 0,
      totalOrdersCount: 0,
      occupationPercentage: 0,
    },
  };
}
