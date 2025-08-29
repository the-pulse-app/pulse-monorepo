# Dashboard App

A modern React dashboard application built with Vite, TanStack Query, and React Router DOM.

## Tech Stack

- **Framework**: React 19 with TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **State Management**: TanStack Query (React Query)
- **Routing**: React Router DOM
- **Icons**: Lucide React
- **UI Utilities**: clsx, tailwind-merge

## Features

- 📊 **Dashboard Overview**: Key metrics and recent activity
- 📈 **Analytics**: Page views, traffic sources, and performance data
- ⚙️ **Settings**: User preferences, notifications, and security
- 📱 **Responsive Design**: Mobile-first approach with sidebar navigation
- 🔄 **Real-time Data**: TanStack Query for efficient data fetching
- 🎨 **Modern UI**: Clean, professional design with Tailwind CSS

## Getting Started

### Prerequisites

- Node.js 20.19.0 or higher
- npm or pnpm

### Installation

1. Install dependencies:

   ```bash
   npm install
   ```

2. Start the development server:

   ```bash
   npm run dev
   ```

3. Open your browser and navigate to `http://localhost:5173`

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## Project Structure

```
src/
├── components/
│   └── Layout.tsx          # Main layout with navigation
├── pages/
│   ├── Dashboard.tsx       # Dashboard overview page
│   ├── Analytics.tsx       # Analytics and metrics page
│   └── Settings.tsx        # User settings page
├── routes.tsx              # React Router configuration
├── App.tsx                 # Main app component
├── main.tsx               # Entry point
└── index.css              # Global styles with Tailwind
```

## Routing

The app uses React Router DOM with the following routes:

- `/` - Dashboard (home page)
- `/analytics` - Analytics and metrics
- `/settings` - User settings and preferences

## Data Fetching

TanStack Query is used for efficient data fetching with:

- Automatic caching and background updates
- Loading and error states
- Optimistic updates
- DevTools for debugging

## Styling

Tailwind CSS provides utility-first styling with:

- Responsive design utilities
- Custom color schemes
- Component-based styling
- Dark mode support (ready for implementation)

## Development

### Adding New Pages

1. Create a new page component in `src/pages/`
2. Add the route to `src/routes.tsx`
3. Update the navigation in `src/components/Layout.tsx`

### Adding New Features

1. Create new components in `src/components/`
2. Use TanStack Query for data fetching
3. Follow the existing design patterns
4. Add proper TypeScript types

### Styling Guidelines

- Use Tailwind CSS utility classes
- Follow the existing color scheme
- Ensure responsive design
- Use consistent spacing and typography

## Deployment

The app can be deployed to any static hosting service:

1. Build the project: `npm run build`
2. Deploy the `dist/` folder to your hosting service

## Contributing

1. Follow the existing code style
2. Add proper TypeScript types
3. Include loading and error states
4. Test responsive design
5. Update documentation as needed

## License

This project is part of the Pulse workspace and follows the same licensing terms.
