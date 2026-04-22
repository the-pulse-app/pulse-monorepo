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
