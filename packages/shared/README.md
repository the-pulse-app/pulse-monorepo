# @pulse/shared

Shared utilities, types, and API clients for Pulse applications.

## Installation

```bash
pnpm add @pulse/shared
```

## Usage

### API Client

```typescript
import { createApiClient } from '@pulse/shared';

const api = createApiClient('http://localhost:3000/api');

// Authentication
const { data: tokens } = await api.auth.login({ email, password });
api.client.setAccessToken(tokens.accessToken);

// Pulse data
const { data: pulseData } = await api.pulse.getPulseData({ page: 1, limit: 10 });

// Users
const { data: user } = await api.user.getUserById('user-id');
```

### Types

```typescript
import type { User, PulseData, ApiResponse } from '@pulse/shared';
```

### Utilities

```typescript
import { formatDate, debounce, generateId } from '@pulse/shared';

const formatted = formatDate(new Date());
const debouncedFn = debounce(() => console.log('debounced'), 300);
const id = generateId();
```

## Exports

- `api/` - API client and endpoint utilities
- `types/` - Shared TypeScript interfaces and types
- `utils/` - Common utility functions

## Development

```bash
# Build the package
pnpm build

# Watch for changes
pnpm dev

# Lint
pnpm lint

# Type check
pnpm check-types
```