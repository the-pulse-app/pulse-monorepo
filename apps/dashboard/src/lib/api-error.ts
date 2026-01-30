export function getApiErrorMessage(error: unknown): string | undefined {
  const maybeError = error as any;

  const message =
    maybeError?.response?.data?.message ??
    maybeError?.response?.data?.error ??
    maybeError?.response?.data ??
    maybeError?.message;

  if (message == null) return undefined;

  if (Array.isArray(message)) return message.join(', ');
  if (typeof message === 'string') return message;

  try {
    return JSON.stringify(message);
  } catch {
    return String(message);
  }
}

