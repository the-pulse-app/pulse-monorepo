const GMT3_TIMEZONE = 'America/Argentina/Buenos_Aires';

export type DateInput = Date | string | number;

const FORMAT_LOCALE = 'es-AR';

function ensureDate(input: DateInput): Date {
  const date =
    input instanceof Date ? new Date(input.getTime()) : new Date(input);
  if (Number.isNaN(date.getTime())) {
    throw new Error('La fecha recibida por la utilidad no es válida.');
  }
  return date;
}

function buildParts(date: Date) {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: GMT3_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });

  const parts = formatter.formatToParts(date);
  return parts.reduce<Record<string, string>>((acc, part) => {
    if (part.type !== 'literal') {
      acc[part.type] = part.value;
    }
    return acc;
  }, {});
}

export function parseToGmt3(input: DateInput): Date {
  const date = ensureDate(input);
  const parts = buildParts(date);
  const isoWithOffset = `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}:${parts.second}-03:00`;
  return new Date(isoWithOffset);
}

function formatWithOptions(
  input: DateInput,
  options: Intl.DateTimeFormatOptions,
): string {
  const date = ensureDate(input);
  return new Intl.DateTimeFormat(FORMAT_LOCALE, {
    timeZone: GMT3_TIMEZONE,
    ...options,
  }).format(date);
}

export function getTimeAgo(dateString: string) {
  const now = new Date();
  const date = new Date(dateString);

  const diffMs = now.getTime() - date.getTime();
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));

  if (diffHours < 24) {
    return `hace ${diffHours}h`;
  }

  const diffDays = Math.floor(diffHours / 24);
  return `hace ${diffDays}d`;
}

export function formatDayNumber(input: DateInput): string {
  return formatWithOptions(input, { day: 'numeric' });
}

export function formatMonthShort(input: DateInput): string {
  return formatWithOptions(input, { month: 'short' });
}

export function formatDayMonthTime(input: DateInput): string {
  return formatWithOptions(input, {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatTimeDayMonthLong(input: DateInput): string {
  const date = parseToGmt3(input);

  const time = new Intl.DateTimeFormat(FORMAT_LOCALE, {
    timeZone: GMT3_TIMEZONE,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date);

  const dayMonth = new Intl.DateTimeFormat(FORMAT_LOCALE, {
    timeZone: GMT3_TIMEZONE,
    day: 'numeric',
    month: 'long',
  }).format(date);

  const [dayPart, monthPart] = dayMonth.split(' de ');
  const formattedDayMonth =
    monthPart !== undefined
      ? `${dayPart} de ${monthPart.charAt(0).toUpperCase()}${monthPart.slice(1)}`
      : dayMonth;

  return `${time}, ${formattedDayMonth}`;
}

export function formatISODateGmt3(input: DateInput): string {
  const date = parseToGmt3(input);
  return date.toISOString();
}

const MS_PER_DAY = 1000 * 60 * 60 * 24;

export function isWithinNextDays(input: DateInput, days: number): boolean {
  const target = ensureDate(input).getTime();
  const now = Date.now();
  if (target < now) return false;
  return target - now <= days * MS_PER_DAY;
}

export function formatDayMonth(input: DateInput): string {
  return formatWithOptions(input, { day: 'numeric', month: 'short' });
}

export function formatWeekdayShort(input: DateInput): string {
  const raw = formatWithOptions(input, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
  return raw.charAt(0).toUpperCase() + raw.slice(1);
}

export const dateUtil = {
  parseToGmt3,
  formatDayNumber,
  formatMonthShort,
  formatDayMonthTime,
  formatTimeDayMonthLong,
  formatISODateGmt3,
  formatDayMonth,
  formatWeekdayShort,
  isWithinNextDays,
  getTimeAgo,
};

export default dateUtil;
