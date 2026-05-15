import type { ActivityResponseDto } from '@pulse/api-client';

type Sellable = NonNullable<ActivityResponseDto['sellables']>[number];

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
