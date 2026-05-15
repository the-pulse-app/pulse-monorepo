import type {
  ActivityResponseDto,
  ActivityTypeResponseDto,
} from '@pulse/api-client';

type Sellable = NonNullable<ActivityResponseDto['sellables']>[number];

function resolveActivityBanner(
  banner: ActivityResponseDto['banner'],
): string | null {
  if (!banner) return null;
  if (typeof banner === 'string') return banner;
  const url = (banner as { url?: unknown })?.url;
  return typeof url === 'string' ? url : null;
}

function getActivityTypeId(activity: ActivityResponseDto): string | null {
  const raw = activity.activityTypeId as unknown;
  if (typeof raw === 'string' && raw.length > 0) return raw;
  return null;
}

export function getCheapestPrice(
  sellables?: Sellable[],
): { price: number; isFree: boolean } | null {
  if (!sellables || sellables.length === 0) return null;
  const visible = sellables.filter((s) => s.visible !== false);
  if (visible.length === 0) return null;

  if (visible.every((s) => s.isClaimableFree || (s.price ?? 0) === 0)) {
    return { price: 0, isFree: true };
  }

  const prices = visible
    .map((s) => s.price)
    .filter((p): p is number => typeof p === 'number');
  if (prices.length === 0) return null;

  return { price: Math.min(...prices), isFree: false };
}

export type StatusChip = {
  label: string;
  tone: 'highlighted';
};

export function getStatusChip(
  activity: ActivityResponseDto,
): StatusChip | null {
  if (activity.highlighted) {
    return { label: 'Destacado', tone: 'highlighted' };
  }
  return null;
}

export function getCategoryName(activity: ActivityResponseDto): string | null {
  const name = (activity.category as { name?: unknown } | undefined)?.name;
  return typeof name === 'string' && name.length > 0 ? name : null;
}

export function getActivityTypeName(
  activity: ActivityResponseDto,
): string | null {
  const name = (activity.activityType as { name?: unknown } | undefined)?.name;
  return typeof name === 'string' && name.length > 0 ? name : null;
}

export type PartitionedUpcoming = {
  highlighted: ActivityResponseDto[];
  thisWeek: ActivityResponseDto[];
  later: ActivityResponseDto[];
};

const MS_PER_DAY = 1000 * 60 * 60 * 24;

function sortByStartDateAsc(
  a: ActivityResponseDto,
  b: ActivityResponseDto,
): number {
  return new Date(a.startDate).getTime() - new Date(b.startDate).getTime();
}

export function partitionUpcoming(
  activities: ActivityResponseDto[] | undefined,
  now: Date = new Date(),
): PartitionedUpcoming {
  if (!activities || activities.length === 0) {
    return { highlighted: [], thisWeek: [], later: [] };
  }

  const sorted = [...activities].sort(sortByStartDateAsc);

  const highlighted = sorted.filter((a) => a.highlighted).slice(0, 5);
  const heroPool = highlighted.length > 0 ? highlighted : sorted.slice(0, 3);

  const weekCutoff = now.getTime() + 7 * MS_PER_DAY;
  const thisWeek = sorted
    .filter((a) => {
      const t = new Date(a.startDate).getTime();
      return t >= now.getTime() && t <= weekCutoff;
    })
    .slice(0, 5);

  const thisWeekIds = new Set(thisWeek.map((a) => a.id));

  const later = sorted.filter((a) => !thisWeekIds.has(a.id)).slice(0, 8);

  return {
    highlighted: heroPool,
    thisWeek,
    later,
  };
}

export type ActivityTypeSelector = {
  id: string;
  name: string;
  image: string;
};

/**
 * Build a rail of activity-type "selectors" — one per type that has at least
 * one upcoming activity with a usable banner. Each selector borrows its image
 * from the most-recently-created upcoming activity of that type. Types with
 * no upcoming activities, or no banner, are skipped.
 */
export function buildActivityTypeSelectors(
  activityTypes: ActivityTypeResponseDto[] | undefined,
  activities: ActivityResponseDto[] | undefined,
  now: Date = new Date(),
): ActivityTypeSelector[] {
  if (!activityTypes || activityTypes.length === 0) return [];
  if (!activities || activities.length === 0) return [];

  const nowMs = now.getTime();
  const upcoming = activities.filter(
    (a) => new Date(a.startDate).getTime() >= nowMs,
  );
  if (upcoming.length === 0) return [];

  const byCreatedAtDesc = [...upcoming].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );

  const result: ActivityTypeSelector[] = [];
  for (const type of activityTypes) {
    const activity = byCreatedAtDesc.find(
      (a) => getActivityTypeId(a) === type.id,
    );
    if (!activity) continue;
    const image = resolveActivityBanner(activity.banner);
    if (!image) continue;
    result.push({ id: type.id, name: type.name, image });
  }
  return result;
}
