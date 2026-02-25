import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

/**
 * Script to verify all OrderItems have userId before making it required
 * Run this before applying the migration that makes userId required
 */
async function verifyAllOrderItemsHaveUserId() {
  console.log('Verifying all OrderItems have userId...');

  try {
    const orderItemsWithoutUserId = await prisma.orderItem.findMany({
      where: {
        userId: null,
      },
      select: {
        id: true,
        orderId: true,
      },
    });

    if (orderItemsWithoutUserId.length > 0) {
      console.error(
        `❌ Found ${orderItemsWithoutUserId.length} OrderItems without userId:`,
      );
      orderItemsWithoutUserId.forEach((item) => {
        console.error(`  - OrderItem ${item.id} (Order: ${item.orderId})`);
      });
      throw new Error(
        'Cannot make userId required: some OrderItems still have null userId',
      );
    }

    const totalCount = await prisma.orderItem.count();
    console.log(`✅ All ${totalCount} OrderItems have userId set`);
    console.log('✅ Safe to make userId required in schema');
  } catch (error) {
    console.error('❌ Verification failed:', error);
    throw error;
  }
}

verifyAllOrderItemsHaveUserId()
  .catch((e) => {
    console.error('Fatal error during verification:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
