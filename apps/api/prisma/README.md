# Prisma Schemas

This directory contains two Prisma schemas for different purposes:

## Main Schema (`schema.prisma`)

- **Database**: PostgreSQL (via Supabase)
- **Purpose**: Core business logic
- **Models**: Users, Orders, Payments, Activities, Categories, etc.
- **Client**: Generated to `@prisma/client`

## Social Schema (`social.prisma`)

- **Database**: MongoDB (planned)
- **Purpose**: Social features
- **Models**: Posts, Comments, Likes, etc. (to be added)
- **Client**: Generated to `@prisma/social-client`

## Usage

### Main Schema

```typescript
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
```

### Social Schema (when implemented)

```typescript
import { PrismaClient as SocialPrismaClient } from '@prisma/social-client';
const socialPrisma = new SocialPrismaClient();
```

## Environment Variables

- `DATABASE_URL`: PostgreSQL connection string for main schema
- `SOCIAL_DATABASE_URL`: MongoDB connection string for social schema

## Commands

### Generate Main Client

```bash
npx prisma generate --schema=prisma/schema.prisma
```

### Generate Social Client

```bash
npx prisma generate --schema=prisma/social.prisma
```

### Generate Both Clients

```bash
npx prisma generate --schema=prisma/schema.prisma && npx prisma generate --schema=prisma/social.prisma
```
