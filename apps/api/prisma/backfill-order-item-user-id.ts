import { PrismaClient, UserProfileType } from '@prisma/client';

const prisma = new PrismaClient();

/**
 * Backfill script to populate OrderItem.userId (current owner) with UserProfile.id
 * based on the original order buyer (Order.userId -> auth user id).
 *
 * DB constraint: order_items.user_id REFERENCES user_profiles(id)
 * Therefore we must map auth user id -> customer profile id.
 */
async function backfillOrderItemUserId() {
  console.log('Starting backfill of OrderItem.userId (owner profile id)...');

  try {
    // Only items missing owner
    const orderItems = await prisma.orderItem.findMany({
      where: { userId: null },
      select: {
        id: true,
        order: {
          select: {
            userId: true, // auth user id (buyer)
          },
        },
      },
    });

    console.log(`Found ${orderItems.length} order items to process`);

    let updated = 0;
    let skipped = 0;
    let errors = 0;

    const batchSize = 100;

    for (let i = 0; i < orderItems.length; i += batchSize) {
      const batch = orderItems.slice(i, i + batchSize);

      // Collect unique auth user ids for this batch
      const authUserIds = Array.from(
        new Set(batch.map((it) => it.order.userId).filter(Boolean)),
      ) as string[];

      // Fetch matching customer profiles in one query
      const profiles = await prisma.userProfile.findMany({
        where: {
          userId: { in: authUserIds },
          type: UserProfileType.customer,
        },
        select: { id: true, userId: true },
      });

      // Map auth user id -> customer profile id
      const authToProfileId = new Map<string, string>();
      for (const p of profiles) authToProfileId.set(p.userId, p.id);

      await prisma.$transaction(
        async (tx) => {
          for (const item of batch) {
            const authUserId = item.order.userId;
            const profileId = authToProfileId.get(authUserId);

            if (!profileId) {
              console.warn(
                `Skipping orderItem ${item.id}: no customer profile for auth user ${authUserId}`,
              );
              skipped++;
              continue;
            }

            try {
              await tx.orderItem.update({
                where: { id: item.id },
                // TS cast kept to avoid stale editor type issues, as you had it
                data: { userId: profileId } as any,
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
        { timeout: 30000 },
      );

      console.log(
        `Processed ${Math.min(i + batchSize, orderItems.length)}/${orderItems.length} items...`,
      );
    }

    console.log('\n✅ Backfill completed!');
    console.log(`- Updated: ${updated} order items`);
    console.log(`- Skipped (no profile): ${skipped}`);
    console.log(`- Errors: ${errors}`);
    console.log(`- OrderItem.userId now points to customer UserProfile.id`);
  } catch (error) {
    console.error('❌ Backfill failed:', error);
    throw error;
  }
}

backfillOrderItemUserId()
  .catch((e) => {
    console.error('Fatal error during backfill:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
