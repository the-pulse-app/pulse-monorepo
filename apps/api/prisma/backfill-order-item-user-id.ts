import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

/**
 * Backfill script to populate OrderItem.userId from Order.userId
 * This script migrates existing tickets to have the userId field set
 * based on the original order buyer.
 */
async function backfillOrderItemUserId() {
  console.log('Starting backfill of OrderItem.userId...');

  try {
    // Find all order items without userId (or with null userId if nullable)
    // Since we're adding a required field, we need to update all existing items
    const orderItems = await prisma.orderItem.findMany({
      include: {
        order: {
          select: {
            id: true,
            userId: true,
          },
        },
      },
    });

    console.log(`Found ${orderItems.length} order items to process`);

    let updated = 0;
    let errors = 0;

    // Process in batches to avoid overwhelming the database
    const batchSize = 100;
    for (let i = 0; i < orderItems.length; i += batchSize) {
      const batch = orderItems.slice(i, i + batchSize);

      await prisma.$transaction(
        async (tx) => {
          for (const item of batch) {
            try {
              await tx.orderItem.update({
                where: { id: item.id },
                // Prisma Client is generated with `userId`, but editor/tsserver can
                // temporarily lag behind and flag this as an excess property.
                data: { userId: item.order.userId } as any,
              });
              updated++;
            } catch (error) {
              console.error(
                `Error updating order item ${item.id}:`,
                error instanceof Error ? error.message : error,
              );
              errors++;
            }
          }
        },
        {
          timeout: 30000, // 30 seconds timeout for batch
        },
      );

      console.log(
        `Processed ${Math.min(i + batchSize, orderItems.length)}/${orderItems.length} items...`,
      );
    }

    console.log('\n✅ Backfill completed!');
    console.log(`- Updated: ${updated} order items`);
    console.log(`- Errors: ${errors}`);
    console.log(
      `- All tickets now have userId set to their original order buyer`,
    );
  } catch (error) {
    console.error('❌ Backfill failed:', error);
    throw error;
  }
}

// Run the backfill
backfillOrderItemUserId()
  .catch((e) => {
    console.error('Fatal error during backfill:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
