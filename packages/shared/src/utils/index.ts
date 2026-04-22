export function formatDate(date: string | Date): string {
  return new Date(date).toLocaleDateString();
}

const ACTIVITY_TITLE_DIACRITICS_REGEX = /[\u0300-\u036f]/g;
const ACTIVITY_TITLE_NON_ALPHANUMERIC_REGEX = /[^a-z0-9]+/g;
const ACTIVITY_TITLE_DUPLICATE_SEPARATOR_REGEX = /-+/g;
const ACTIVITY_TITLE_EDGE_SEPARATOR_REGEX = /^-+|-+$/g;

export function normalizeActivityTitle(title: string): string {
  return title
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(ACTIVITY_TITLE_DIACRITICS_REGEX, '')
    .replace(ACTIVITY_TITLE_NON_ALPHANUMERIC_REGEX, '-')
    .replace(ACTIVITY_TITLE_DUPLICATE_SEPARATOR_REGEX, '-')
    .replace(ACTIVITY_TITLE_EDGE_SEPARATOR_REGEX, '');
}

export function formatDateTime(date: string | Date): string {
  return new Date(date).toLocaleString();
}

export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number,
): (...args: Parameters<T>) => void {
  let timeout: ReturnType<typeof setTimeout>;
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func.apply(null, args), wait);
  };
}

export function throttle<T extends (...args: any[]) => any>(
  func: T,
  limit: number,
): (...args: Parameters<T>) => void {
  let inThrottle: boolean;
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func.apply(null, args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
}

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function deepClone<T>(obj: T): T {
  if (obj === null || typeof obj !== 'object') return obj;
  if (obj instanceof Date) return new Date(obj.getTime()) as unknown as T;
  if (Array.isArray(obj)) return obj.map(deepClone) as unknown as T;

  const cloned = {} as T;
  for (const key in obj) {
    if (obj.hasOwnProperty(key)) {
      cloned[key] = deepClone(obj[key]);
    }
  }
  return cloned;
}

export function omit<T extends Record<string, any>, K extends keyof T>(
  obj: T,
  keys: K[],
): Omit<T, K> {
  const result = { ...obj };
  keys.forEach((key) => delete result[key]);
  return result;
}

export function pick<T extends Record<string, any>, K extends keyof T>(
  obj: T,
  keys: K[],
): Pick<T, K> {
  const result = {} as Pick<T, K>;
  keys.forEach((key) => {
    if (key in obj) {
      result[key] = obj[key];
    }
  });
  return result;
}
