---
name: ActivityDetails Tab Migration
overview: Migrate ActivityDetails page to use tabs (Orders, Participants, Schedules, Sellables) and move "Estadísticas Rápidas" to flashier white background cards at the top of the description section.
todos:
  - id: "1"
    content: Create statistics cards component with white background - extract from sidebar and style as flashy cards
    status: pending
  - id: "2"
    content: Add tabs structure to main content area - import Tabs components and wrap content
    status: pending
  - id: "3"
    content: Organize Orders tab - move existing orders section into Orders tab (default)
    status: pending
  - id: "4"
    content: Create Participants tab - extract unique users from orders and display user list/cards
    status: pending
  - id: "5"
    content: Move Schedules to Schedules tab - relocate schedules section into tab
    status: pending
  - id: "6"
    content: Move Sellables to Sellables tab - relocate sellables section into tab
    status: pending
  - id: "7"
    content: Update sidebar - remove statistics card, keep Quick Actions, Requirements, Included
    status: pending
  - id: "8"
    content: Update skeleton loading state to match new tab structure
    status: pending
---

# ActivityDetails Tab Migration Plan

## Overview

Restructure the ActivityDetails page to use a tabbed interface and enhance the statistics display with flashier white background cards.

## Current Structure Analysis

The current `ActivityDetails.tsx` has:

- Hero section with banner and activity info
- Main content area with: Description, Sellables, Schedules, Orders, Reviews (all stacked vertically)
- Sidebar with: Quick Statistics, Quick Actions, Requirements, Included

## Changes Required

### 1. Create Statistics Cards Component

- Extract "Estadísticas Rápidas" from sidebar (lines 605-674)
- Create new white background cards with enhanced styling
- Display 4 statistics: Participantes, Ingresos totales, Órdenes aprobadas, Ocupación
- Position at top of description section (before the description card)

### 2. Implement Tab Structure

- Import tabs components from `@/components/ui/tabs`
- Wrap main content area with Tabs component
- Create 4 tabs:
  - **Orders** (default/main tab): Current orders table
  - **Participants**: List of unique users from orders with their details
  - **Schedules**: Current schedules section
  - **Sellables**: Current sellables section

### 3. Tab Content Organization

**Orders Tab (Main)**

- Keep existing orders table (lines 492-592)
- This becomes the default active tab

**Participants Tab**

- Extract unique users from `ordersData.orders`
- Display user cards/list with: avatar, name, order count, total spent
- Show participant count from `activityData.summary?.participantCount`

**Schedules Tab**

- Move current schedules section (lines 458-490)
- Keep ScheduleDisplay, ScheduleSlotsTable, ScheduleButton

**Sellables Tab**

- Move current sellables section (lines 408-456)
- Keep SellableCard grid and add item functionality

### 4. Layout Adjustments

**Statistics Cards Section**

- Place above Description card in main content area
- Use white background cards with subtle shadows
- Grid layout: 2x2 on desktop, 1 column on mobile
- Each card shows: icon, label, value, optional trend indicator

**Description Section**

- Keep below statistics cards
- Maintain current styling

**Sidebar**

- Remove "Estadísticas Rápidas" card
- Keep: Quick Actions, Requirements, Included

### 5. Component Structure

```
ActivityDetails
├── Header (unchanged)
├── Hero Section (unchanged)
└── Main Content Area
    ├── Statistics Cards (NEW - white BG, top of description)
    ├── Description Card
    └── Tabs Container
        ├── Orders Tab (default)
        ├── Participants Tab
        ├── Schedules Tab
        └── Sellables Tab
└── Sidebar
    ├── Quick Actions
    ├── Requirements
    └── Included
```

## Implementation Details

### Statistics Cards

- Create `QuickStatsCards` component or inline in ActivityDetails
- Use white background (`bg-white` or `bg-card`)
- Add subtle border and shadow for depth
- Icons: Users, DollarSign, CheckCircle, TrendingUp
- Responsive grid: `grid-cols-1 md:grid-cols-2 lg:grid-cols-4`

### Participants Tab

- Extract unique users from orders: `new Map(orders.map(o => [o.user.id, o.user]))`
- Calculate per-user stats: order count, total spent
- Display as cards or table with user info

### Tab Navigation

- Use Radix UI Tabs (already available)
- Default to "orders" tab
- Tab labels: "Órdenes", "Participantes", "Horarios", "Items"

## Files to Modify

1. `apps/dashboard/src/pages/ActivityDetails.tsx`

   - Add tabs import
   - Restructure main content area
   - Create statistics cards section
   - Organize content into tabs
   - Remove statistics from sidebar

## Data Dependencies

- `activityData.summary` - for statistics values
- `ordersData.orders` - for orders tab and participants extraction
- `scheduleData`, `scheduleSlots` - for schedules tab
- `activityData.sellables` - for sellables tab

## Styling Notes

- Statistics cards: white background, rounded corners, subtle shadows
- Maintain existing dark theme compatibility
- Ensure mobile responsiveness
- Keep consistent spacing with existing design system