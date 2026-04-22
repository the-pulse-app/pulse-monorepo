import { normalizeActivityTitle } from './normalizeActivityTitle';

export function buildActivityPath(params: {
  title?: string | null;
  fallbackRef?: string | null;
}): string | null {
  const normalizedTitle = params.title
    ? normalizeActivityTitle(params.title)
    : null;
  const activityReference = normalizedTitle || params.fallbackRef;

  return activityReference ? `/activity/${activityReference}` : null;
}

export function buildReviewPath(params: {
  title?: string | null;
  fallbackRef?: string | null;
}): string | null {
  const normalizedTitle = params.title
    ? normalizeActivityTitle(params.title)
    : null;
  const activityReference = normalizedTitle || params.fallbackRef;

  return activityReference ? `/review/${activityReference}` : null;
}
