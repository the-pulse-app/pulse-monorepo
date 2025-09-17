# Landing App

A modern landing site built with Vite, React, and TanStack Query.

## Features

- ⚡️ Vite for fast development and building
- ⚛️ React 19 with TypeScript
- 🔄 TanStack Query (React Query) for server state management
- 🎨 Tailwind CSS for styling
- 📦 Integration with @pulse/api-client
- 🧹 ESLint for code quality
- 🔧 Modern build configuration

## Getting Started

### Development

```bash
pnpm dev
```

### Build

```bash
pnpm build
```

### Production Build

```bash
pnpm build:production
```

### Preview

```bash
pnpm preview
```

### Lint

```bash
pnpm lint
```

## Project Structure

```
src/
├── components/     # Reusable UI components
├── hooks/         # Custom React hooks
├── lib/           # Utility functions
├── pages/         # Page components
├── utils/         # Helper utilities
├── App.tsx        # Main app component
├── main.tsx       # App entry point
└── index.css      # Global styles
```

## API Integration

This app is configured to work with the `@pulse/api-client` package. Use TanStack Query hooks for server state management:

```tsx
import { useQuery } from '@tanstack/react-query';

function MyComponent() {
  const { data, isLoading } = useQuery({
    queryKey: ['my-data'],
    queryFn: () => apiClient.getData(),
  });

  // Component logic
}
```

## Build Scripts

- `dev` - Start development server
- `build` - Build for production
- `build:production` - TypeScript check + build
- `build:cloudflare` - Build optimized for Cloudflare
- `preview` - Preview production build
- `lint` - Run ESLint
