# Migración: Agregar userId a OrderItem

Esta migración agrega el campo `userId` a la tabla `order_items` para soportar la asignación de un dueño específico independiente de la orden de compra.

## Pasos de Migración

### 1. Aplicar la migración de Prisma (columna nullable)

```bash
npm run db:migrate
```

Esto creará la columna `user_id` como nullable en la tabla `order_items`.

### 2. Ejecutar el script de backfill

```bash
npm run db:backfill:order-item-user-id
```

Este script:
- Recorre todos los `OrderItem` existentes
- Copia el `userId` de su `Order` padre al campo `userId` del `OrderItem`
- Procesa en lotes de 100 para optimizar el rendimiento

### 3. Verificar que todos los registros tienen userId

```bash
npm run db:verify:order-item-user-id
```

Este script verifica que no queden `OrderItem` con `userId` null antes de hacer el campo requerido.

### 4. Hacer el campo requerido (migración final)

Edita `prisma/schema.prisma` y cambia:

```prisma
userId String? @map("user_id") @db.Uuid
```

a:

```prisma
userId String @map("user_id") @db.Uuid
```

Y actualiza la relación:

```prisma
owner UserProfile? @relation("OwnedTickets", ...)
```

a:

```prisma
owner UserProfile @relation("OwnedTickets", ...)
```

Luego ejecuta:

```bash
npm run db:migrate
```

### 5. Regenerar Prisma Client

```bash
npm run db:generate
```

## Validaciones Implementadas

Las siguientes validaciones fueron agregadas en `scan-ticket.use-case.ts`:

1. **Ticket existe**: Valida que el `OrderItem` existe
2. **Pertenece al requester**: Valida que `OrderItem.userId` coincide con el `userId` del request
3. **Receptor existe y es distinto**: Valida que el `scannerId` existe y es diferente del `userId` del ticket

## Notas Importantes

- Durante el período de migración, el código usa un fallback: si `OrderItem.userId` es null, usa `Order.userId`
- Después de completar la migración, este fallback ya no será necesario
- El índice en `userId` se crea automáticamente para optimizar consultas de "Mis Tickets"

## Rollback

Si necesitas hacer rollback:

1. Elimina la columna `user_id` de `order_items`
2. Revierte los cambios en el código que usan `OrderItem.userId`

```sql
ALTER TABLE order_items DROP COLUMN user_id;
```
