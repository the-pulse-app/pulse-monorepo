import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import {
  ActivityFilters,
  ActivityRepositoryInterface,
  ActivityWithRelations,
} from '@/activity/domain/interfaces/activity.repository-interface';
import { normalizeActivityTitle } from '@/activity/domain/utils/normalize-activity-title';
import { ActivityStatus, Prisma } from '@prisma/client';
import {
  v4 as uuidv4,
  validate as uuidValidate,
  version as uuidVersion,
} from 'uuid';

const NORMALIZED_ACTIVITY_TITLE_SQL = Prisma.sql`
  trim(both '-' from regexp_replace(
    regexp_replace(
      lower(
        translate(
          "title",
          'áàäâãåéèëêíìïîóòöôõúùüûñçýÿ',
          'aaaaaaeeeeiiiiooooouuuuncyy'
        )
      ),
      '[^a-z0-9]+',
      '-',
      'g'
    ),
    '-+',
    '-',
    'g'
  ))
`;

function isUuidV4(value: string): boolean {
  return uuidValidate(value) && uuidVersion(value) === 4;
}

@Injectable()
export class ActivityPrismaRepository implements ActivityRepositoryInterface {
  constructor(private readonly prisma: PrismaService) {}

  save(data: Prisma.ActivityCreateInput): Promise<ActivityWithRelations> {
    return this.prisma.activity.create({
      data: {
        id: uuidv4(),
        ...data,
      },
      include: {
        organizer: {
          include: {
            organization: true,
          },
        },
        category: true,
        activityType: true,
        location: true,
        sellables: true,
        schedules: {
          include: {
            scheduleSlots: true,
          },
        },
      },
    });
  }

  findById(id: string): Promise<ActivityWithRelations | null> {
    return this.prisma.activity.findUnique({
      where: { id },
      include: {
        organizer: {
          include: {
            organization: true,
          },
        },
        category: true,
        activityType: true,
        location: true,
        sellables: true,
        schedules: {
          include: {
            scheduleSlots: true,
          },
        },
      },
    });
  }

  async findByNormalizedTitle(
    normalizedTitle: string,
  ): Promise<ActivityWithRelations | null> {
    const activityId = await this.findIdByNormalizedTitle(normalizedTitle);
    return activityId ? this.findById(activityId) : null;
  }

  async findByReference(
    reference: string,
  ): Promise<ActivityWithRelations | null> {
    const trimmedReference = reference.trim();

    if (isUuidV4(trimmedReference)) {
      const activity = await this.findById(trimmedReference);
      if (activity) {
        return activity;
      }
    }

    return this.findByNormalizedTitle(trimmedReference);
  }

  findByOrganizer(organizerId: string): Promise<ActivityWithRelations[]> {
    return this.prisma.activity.findMany({
      where: { organizerId },
      include: {
        organizer: {
          include: {
            organization: true,
          },
        },
        category: true,
        activityType: true,
        location: true,
        sellables: true,
        schedules: {
          include: {
            scheduleSlots: true,
          },
        },
      },
      orderBy: { startDate: 'asc' },
    });
  }

  findByCategory(categoryId: string): Promise<ActivityWithRelations[]> {
    return this.prisma.activity.findMany({
      where: {
        categoryId,
        status: ActivityStatus.active,
        isHidden: false,
      },
      include: {
        organizer: {
          include: {
            organization: true,
          },
        },
        category: true,
        activityType: true,
        location: true,
        sellables: true,
        schedules: {
          include: {
            scheduleSlots: {
              take: 1,
            },
          },
        },
      },
      orderBy: { startDate: 'asc' },
    });
  }

  findByActivityType(activityTypeId: string): Promise<ActivityWithRelations[]> {
    return this.prisma.activity.findMany({
      where: {
        activityTypeId,
        status: ActivityStatus.active,
        isHidden: false,
      },
      include: {
        organizer: {
          include: {
            organization: true,
          },
        },
        category: true,
        activityType: true,
        location: true,
        sellables: true,
        schedules: {
          include: {
            scheduleSlots: true,
          },
        },
      },
      orderBy: { startDate: 'asc' },
    });
  }

  findByStatus(status: string): Promise<ActivityWithRelations[]> {
    return this.prisma.activity.findMany({
      where: {
        status: status as ActivityStatus,
        isHidden: false,
      },
      include: {
        organizer: {
          include: {
            organization: true,
          },
        },
        category: true,
        activityType: true,
        location: true,
        sellables: true,
        schedules: {
          include: {
            scheduleSlots: true,
          },
        },
      },
      orderBy: { startDate: 'asc' },
    });
  }

  findAll(): Promise<ActivityWithRelations[]> {
    return this.prisma.activity.findMany({
      include: {
        organizer: {
          include: {
            organization: true,
          },
        },
        category: true,
        activityType: true,
        location: true,
        sellables: true,
        schedules: {
          include: {
            scheduleSlots: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  update(
    id: string,
    data: Prisma.ActivityUpdateInput,
  ): Promise<ActivityWithRelations> {
    return this.prisma.activity.update({
      where: { id },
      data: {
        ...data,
        updatedAt: new Date(),
      },
      include: {
        organizer: {
          include: {
            organization: true,
          },
        },
        category: true,
        activityType: true,
        location: true,
        sellables: true,
        schedules: {
          include: {
            scheduleSlots: true,
          },
        },
      },
    });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.activity.delete({
      where: { id },
    });
  }

  findByDateRange(
    startDate: Date,
    endDate: Date,
  ): Promise<ActivityWithRelations[]> {
    return this.prisma.activity.findMany({
      where: {
        AND: [{ startDate: { gte: startDate } }, { endDate: { lte: endDate } }],
      },
      include: {
        organizer: {
          include: {
            organization: true,
          },
        },
        category: true,
        activityType: true,
        location: true,
        sellables: true,
        schedules: {
          include: {
            scheduleSlots: true,
          },
        },
      },
      orderBy: { startDate: 'asc' },
    });
  }

  async findUpcoming(highlighted?: boolean): Promise<ActivityWithRelations[]> {
    const now = new Date();
    const activities = await this.prisma.activity.findMany({
      where: {
        OR: [
          { startDate: { gt: now } },
          { schedules: { some: { endDate: { gt: now } } } },
        ],
        status: ActivityStatus.active,
        isHidden: false,
        // ...(highlighted !== undefined ? { highlighted } : {}),
      },
      include: {
        organizer: {
          include: {
            organization: true,
          },
        },
        category: true,
        activityType: true,
        location: true,
        sellables: { where: { visible: true } },
        schedules: {
          include: {
            scheduleSlots: {
              orderBy: { startDate: 'asc' },
            },
          },
        },
      },
      orderBy: { startDate: 'asc' },
    });

    return activities;
  }

  async findWithFilters(
    filters: ActivityFilters,
  ): Promise<ActivityWithRelations[]> {
    const where: Prisma.ActivityWhereInput = {};
    const now = new Date();

    if (filters.organizerId) {
      where.organizerId = filters.organizerId;
    }

    if (filters.categoryIds && filters.categoryIds.length > 0) {
      where.categoryId = { in: filters.categoryIds };
    } else if (filters.categoryId) {
      where.categoryId = filters.categoryId;
    }

    if (filters.activityTypeIds && filters.activityTypeIds.length > 0) {
      where.activityTypeId = { in: filters.activityTypeIds };
    } else if (filters.activityTypeId) {
      where.activityTypeId = filters.activityTypeId;
    }

    if (filters.status) {
      where.status = filters.status as ActivityStatus;
    }

    if (!filters.status) {
      where.status = ActivityStatus.active;
    }

    if (!filters.includeHidden) {
      where.isHidden = false;
    }

    if (filters.upcoming === true) {
      where.OR = [
        { startDate: { gt: now } },
        { schedules: { some: { endDate: { gt: now } } } },
      ];
    }

    return this.prisma.activity.findMany({
      where,
      include: {
        organizer: {
          include: {
            organization: true,
          },
        },
        category: true,
        activityType: true,
        location: true,
        sellables: { where: { visible: true } },
        schedules: {
          include: {
            scheduleSlots: {
              where: {
                startDate: { gt: now },
                isActive: true,
                availableOccupancy: { gt: 0 },
              },
              orderBy: { startDate: 'asc' },
              take: 1,
            },
          },
        },
      },
      orderBy: { startDate: 'asc' },
    });
  }

  countByOrganizerAndStatus(params: {
    organizerId?: string | null;
    status: string;
  }): Promise<number> {
    const { organizerId, status } = params;
    return this.prisma.activity.count({
      where: {
        ...(organizerId ? { organizerId } : {}),
        status: status as ActivityStatus,
      },
    });
  }

  async findDuplicateByNormalizedTitle(params: {
    normalizedTitle: string;
    excludeId?: string;
  }): Promise<ActivityWithRelations | null> {
    const activityId = await this.findIdByNormalizedTitle(
      params.normalizedTitle,
      params.excludeId,
    );

    return activityId ? this.findById(activityId) : null;
  }

  countByOrganizerAndStartDateRange(params: {
    organizerId?: string | null;
    startDateGte: Date;
    startDateLte: Date;
  }): Promise<number> {
    const { organizerId, startDateGte, startDateLte } = params;
    return this.prisma.activity.count({
      where: {
        ...(organizerId ? { organizerId } : {}),
        startDate: {
          gte: startDateGte,
          lte: startDateLte,
        },
      },
    });
  }

  private async findIdByNormalizedTitle(
    normalizedTitle: string,
    excludeId?: string,
  ): Promise<string | null> {
    const normalizedReference = normalizeActivityTitle(normalizedTitle);
    if (!normalizedReference) {
      return null;
    }

    const exclusionClause = excludeId
      ? Prisma.sql`AND "id" <> ${excludeId}::uuid`
      : Prisma.empty;

    const result = await this.prisma.$queryRaw<
      Array<{ id: string }>
    >(Prisma.sql`
      SELECT "id"
      FROM "activities"
      WHERE ${NORMALIZED_ACTIVITY_TITLE_SQL} = ${normalizedReference}
      ${exclusionClause}
      ORDER BY "createdAt" ASC
      LIMIT 1
    `);

    return result[0]?.id ?? null;
  }
}
