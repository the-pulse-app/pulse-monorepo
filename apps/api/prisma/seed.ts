import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  //   // Clear existing data
  //   await prisma.sellable.deleteMany();
  //   await prisma.activity.deleteMany();
  //   await prisma.category.deleteMany();
  //   await prisma.payment.deleteMany();
  //   await prisma.order.deleteMany();
  //   await prisma.membership.deleteMany();
  //   await prisma.userProfile.deleteMany();
  //   await prisma.userProfile.deleteMany();

  //   console.log('Seeding database...');

  //   // Create categories for outdoor adventures
  const categories = await Promise.all([
    prisma.category.create({
      data: {
        name: 'Hiking & Trekking',
      },
    }),
    prisma.category.create({
      data: {
        name: 'Rock Climbing',
      },
    }),
    prisma.category.create({
      data: {
        name: 'Water Sports',
      },
    }),
    prisma.category.create({
      data: {
        name: 'Mountain Biking',
      },
    }),
    prisma.category.create({
      data: {
        name: 'Camping & Survival',
      },
    }),
  ]);

  console.log('Categories created successfully!');
  console.log(`Created ${categories.length} categories`);
}

//   // Create users
//   const admin = await prisma.userProfile.create({
//     data: {
//       type: 'admin',
//       auth: 'auth_admin_123',
//       profile: {
//         create: {
//           dni: '12345678A',
//           configs: '{"notifications": true, "language": "en"}',
//           birthDate: new Date('1985-03-15'),
//         },
//       },
//     },
//   });

//   const organizer1 = await prisma.userProfile.create({
//     data: {
//       type: 'organizer',
//       auth: 'auth_organizer_456',
//       googleId: 'google_organizer_123',
//       profile: {
//         create: {
//           dni: '87654321B',
//           configs: '{"notifications": true, "language": "en"}',
//           birthDate: new Date('1990-07-22'),
//         },
//       },
//     },
//   });

//   const organizer2 = await prisma.userProfile.create({
//     data: {
//       type: 'organizer',
//       auth: 'auth_organizer_789',
//       profile: {
//         create: {
//           dni: '11223344C',
//           configs: '{"notifications": true, "language": "en"}',
//           birthDate: new Date('1988-11-10'),
//         },
//       },
//     },
//   });

//   const ambassador = await prisma.userProfile.create({
//     data: {
//       type: 'ambassador',
//       auth: 'auth_ambassador_101',
//       profile: {
//         create: {
//           dni: '99887766D',
//           configs: '{"notifications": true, "language": "en"}',
//           birthDate: new Date('1992-05-18'),
//         },
//       },
//     },
//   });

//   const customers = await Promise.all([
//     prisma.userProfile.create({
//       data: {
//         type: 'customer',
//         auth: 'auth_customer_201',
//         googleId: 'google_customer_456',
//         profile: {
//           create: {
//             dni: '55443322E',
//             configs: '{"notifications": true, "language": "en"}',
//             birthDate: new Date('1995-01-08'),
//           },
//         },
//       },
//     }),
//     prisma.userProfile.create({
//       data: {
//         type: 'customer',
//         auth: 'auth_customer_202',
//         appleId: 'apple_customer_789',
//         profile: {
//           create: {
//             dni: '66554433F',
//             configs: '{"notifications": false, "language": "es"}',
//             birthDate: new Date('1993-09-25'),
//           },
//         },
//       },
//     }),
//     prisma.userProfile.create({
//       data: {
//         type: 'customer',
//         auth: 'auth_customer_203',
//         profile: {
//           create: {
//             dni: '77665544G',
//             configs: '{"notifications": true, "language": "en"}',
//             birthDate: new Date('1991-12-03'),
//           },
//         },
//       },
//     }),
//   ]);

//   // Create memberships
//   await prisma.membership.create({
//     data: {
//       organizerId: organizer1.id,
//     },
//   });

//   await prisma.membership.create({
//     data: {
//       organizerId: organizer2.id,
//     },
//   });

//   // Create activities
//   const activities = await Promise.all([
//     prisma.activity.create({
//       data: {
//         organizerId: organizer1.id,
//         categoryId: categories[0].id, // Hiking & Trekking
//         date: new Date('2025-10-15'),
//         description:
//           'Guided hike through the stunning mountain trails with breathtaking views and wildlife spotting opportunities.',
//         banner: 'https://example.com/mountain-hike-banner.jpg',
//         location: 'Rocky Mountain National Park, Colorado',
//         startDate: new Date('2025-10-15T08:00:00Z'),
//         endDate: new Date('2025-10-15T16:00:00Z'),
//         requiresDocumentation: true,
//         status: 'published',
//         badge: 'mountain-explorer',
//       },
//     }),
//     prisma.activity.create({
//       data: {
//         organizerId: organizer1.id,
//         categoryId: categories[1].id, // Rock Climbing
//         date: new Date('2025-10-22'),
//         description:
//           'Beginner-friendly rock climbing session with professional instructors and all equipment provided.',
//         banner: 'https://example.com/rock-climbing-banner.jpg',
//         location: 'Red Rock Canyon, Nevada',
//         startDate: new Date('2025-10-22T09:00:00Z'),
//         endDate: new Date('2025-10-22T17:00:00Z'),
//         requiresDocumentation: true,
//         status: 'published',
//         badge: 'rock-warrior',
//       },
//     }),
//     prisma.activity.create({
//       data: {
//         organizerId: organizer2.id,
//         categoryId: categories[2].id, // Water Sports
//         date: new Date('2025-11-05'),
//         description:
//           'Thrilling white water rafting adventure suitable for intermediate to advanced participants.',
//         banner: 'https://example.com/rafting-banner.jpg',
//         location: 'Colorado River, Grand Canyon',
//         startDate: new Date('2025-11-05T10:00:00Z'),
//         endDate: new Date('2025-11-05T15:00:00Z'),
//         requiresDocumentation: false,
//         status: 'published',
//         badge: 'river-runner',
//       },
//     }),
//     prisma.activity.create({
//       data: {
//         organizerId: organizer2.id,
//         categoryId: categories[3].id, // Mountain Biking
//         date: new Date('2025-11-12'),
//         description:
//           'Epic mountain biking trails through forests and alpine meadows with varying difficulty levels.',
//         banner: 'https://example.com/mountain-biking-banner.jpg',
//         location: 'Moab, Utah',
//         startDate: new Date('2025-11-12T07:00:00Z'),
//         endDate: new Date('2025-11-12T18:00:00Z'),
//         requiresDocumentation: false,
//         status: 'published',
//         badge: 'trail-blazer',
//       },
//     }),
//     prisma.activity.create({
//       data: {
//         organizerId: organizer1.id,
//         categoryId: categories[4].id, // Camping & Survival
//         date: new Date('2025-12-01'),
//         description:
//           'Weekend wilderness survival course including shelter building, fire making, and foraging techniques.',
//         banner: 'https://example.com/survival-banner.jpg',
//         location: 'Yellowstone National Park, Wyoming',
//         startDate: new Date('2025-12-01T14:00:00Z'),
//         endDate: new Date('2025-12-03T12:00:00Z'),
//         requiresDocumentation: true,
//         status: 'draft',
//       },
//     }),
//   ]);

//   // Create sellables (access tickets and add-ons)
//   await Promise.all([
//     // Mountain Hike - Access ticket
//     prisma.sellable.create({
//       data: {
//         activityId: activities[0].id,
//         type: 'access',
//         name: 'Mountain Hike Access',
//         description: 'Full day mountain hiking experience with guide',
//         price: 75.0,
//         quantity: 20,
//         transferable: true,
//         visible: true,
//       },
//     }),
//     // Mountain Hike - Equipment rental
//     prisma.sellable.create({
//       data: {
//         activityId: activities[0].id,
//         type: 'equipment',
//         name: 'Hiking Equipment Rental',
//         description:
//           'Complete hiking gear including boots, poles, and backpack',
//         price: 25.0,
//         quantity: 30,
//         transferable: false,
//         visible: true,
//       },
//     }),
//     // Mountain Hike - Lunch package
//     prisma.sellable.create({
//       data: {
//         activityId: activities[0].id,
//         type: 'food',
//         name: 'Trail Lunch Package',
//         description: 'Nutritious packed lunch for the hiking adventure',
//         price: 15.0,
//         quantity: 50,
//         transferable: false,
//         visible: true,
//       },
//     }),

//     // Rock Climbing - Access ticket
//     prisma.sellable.create({
//       data: {
//         activityId: activities[1].id,
//         type: 'access',
//         name: 'Rock Climbing Access',
//         description: 'Beginner rock climbing session with instructor',
//         price: 120.0,
//         quantity: 12,
//         transferable: false,
//         visible: true,
//       },
//     }),
//     // Rock Climbing - Premium gear
//     prisma.sellable.create({
//       data: {
//         activityId: activities[1].id,
//         type: 'equipment',
//         name: 'Premium Climbing Gear',
//         description: 'Professional-grade climbing equipment upgrade',
//         price: 40.0,
//         quantity: 20,
//         transferable: false,
//         visible: true,
//       },
//     }),

//     // White Water Rafting - Access ticket
//     prisma.sellable.create({
//       data: {
//         activityId: activities[2].id,
//         type: 'access',
//         name: 'White Water Rafting Access',
//         description: 'Thrilling rafting adventure on Colorado River',
//         price: 95.0,
//         quantity: 16,
//         transferable: true,
//         visible: true,
//       },
//     }),
//     // White Water Rafting - Photo package
//     prisma.sellable.create({
//       data: {
//         activityId: activities[2].id,
//         type: 'merch',
//         name: 'Adventure Photo Package',
//         description: 'Professional photos and video of your rafting experience',
//         price: 30.0,
//         quantity: 25,
//         transferable: false,
//         visible: true,
//       },
//     }),

//     // Mountain Biking - Standard access
//     prisma.sellable.create({
//       data: {
//         activityId: activities[3].id,
//         type: 'access',
//         name: 'Mountain Biking Access - Standard',
//         description: 'Full day mountain biking on intermediate trails',
//         price: 85.0,
//         quantity: 25,
//         transferable: true,
//         visible: true,
//       },
//     }),
//     // Mountain Biking - Budget access
//     prisma.sellable.create({
//       data: {
//         activityId: activities[3].id,
//         type: 'access',
//         name: 'Mountain Biking Access - Budget',
//         description: 'Half day mountain biking on beginner trails',
//         price: 65.0,
//         quantity: 15,
//         transferable: true,
//         visible: true,
//       },
//     }),
//     // Mountain Biking - Bike rental
//     prisma.sellable.create({
//       data: {
//         activityId: activities[3].id,
//         type: 'equipment',
//         name: 'Mountain Bike Rental',
//         description: 'High-quality mountain bike rental for the day',
//         price: 35.0,
//         quantity: 40,
//         transferable: false,
//         visible: true,
//       },
//     }),
//     // Mountain Biking - Protective gear
//     prisma.sellable.create({
//       data: {
//         activityId: activities[3].id,
//         type: 'equipment',
//         name: 'Protective Gear Package',
//         description: 'Helmet, knee pads, and protective equipment',
//         price: 20.0,
//         quantity: 30,
//         transferable: false,
//         visible: true,
//       },
//     }),

//     // Survival Course - Access ticket (draft, not visible)
//     prisma.sellable.create({
//       data: {
//         activityId: activities[4].id,
//         type: 'access',
//         name: 'Wilderness Survival Course',
//         description: 'Comprehensive 3-day survival training program',
//         price: 250.0,
//         quantity: 8,
//         transferable: false,
//         visible: false,
//       },
//     }),
//     // Survival Course - Insurance
//     prisma.sellable.create({
//       data: {
//         activityId: activities[4].id,
//         type: 'insurance',
//         name: 'Adventure Insurance Coverage',
//         description: 'Comprehensive insurance for wilderness activities',
//         price: 45.0,
//         quantity: 15,
//         transferable: false,
//         visible: false,
//       },
//     }),
//   ]);

//   // Create orders
//   const orders = await Promise.all([
//     prisma.order.create({
//       data: {
//         userId: customers[0].id,
//         amount: 100.0,
//         service: 'Mountain Hike + Lunch Package',
//         total: 100.0,
//         date: new Date('2025-09-15'),
//         ambassadorId: ambassador.id,
//       },
//     }),
//     prisma.order.create({
//       data: {
//         userId: customers[1].id,
//         amount: 160.0,
//         service: 'Rock Climbing + Premium Gear',
//         total: 160.0,
//         date: new Date('2025-09-18'),
//       },
//     }),
//     prisma.order.create({
//       data: {
//         userId: customers[2].id,
//         amount: 125.0,
//         service: 'White Water Rafting + Photo Package',
//         total: 125.0,
//         date: new Date('2025-09-20'),
//         ambassadorId: ambassador.id,
//       },
//     }),
//   ]);

//   // Create payments
//   await Promise.all([
//     prisma.payment.create({
//       data: {
//         orderId: orders[0].id,
//         amount: 100.0,
//         platform: 'stripe',
//         date: new Date('2025-09-15'),
//         status: 'completed',
//       },
//     }),
//     prisma.payment.create({
//       data: {
//         orderId: orders[1].id,
//         amount: 160.0,
//         platform: 'paypal',
//         date: new Date('2025-09-18'),
//         status: 'completed',
//       },
//     }),
//     prisma.payment.create({
//       data: {
//         orderId: orders[2].id,
//         amount: 125.0,
//         platform: 'stripe',
//         date: new Date('2025-09-20'),
//         status: 'pending',
//       },
//     }),
//   ]);

//   console.log('Database seeded successfully!');
//   console.log(`Created:`);
//   console.log(`- ${categories.length} categories`);
//   console.log(
//     `- 1 admin, 2 organizers, 1 ambassador, ${customers.length} customers`,
//   );
//   console.log(`- ${activities.length} activities`);
//   console.log(
//     `- Multiple sellables (access, equipment, food, merch, insurance)`,
//   );
//   console.log(`- ${orders.length} orders with payments`);
// }

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
