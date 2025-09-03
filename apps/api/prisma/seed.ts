import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    // Clear existing data
    await prisma.addon.deleteMany();
    await prisma.accessType.deleteMany();
    await prisma.activity.deleteMany();
    await prisma.category.deleteMany();
    await prisma.payment.deleteMany();
    await prisma.order.deleteMany();
    await prisma.membership.deleteMany();
    await prisma.userProfile.deleteMany();
    await prisma.user.deleteMany();

    console.log('Seeding database...');

    // Create categories for outdoor adventures
    const categories = await Promise.all([
        prisma.category.create({
            data: {
                name: 'Hiking & Trekking'
            }
        }),
        prisma.category.create({
            data: {
                name: 'Rock Climbing'
            }
        }),
        prisma.category.create({
            data: {
                name: 'Water Sports'
            }
        }),
        prisma.category.create({
            data: {
                name: 'Mountain Biking'
            }
        }),
        prisma.category.create({
            data: {
                name: 'Camping & Survival'
            }
        })
    ]);

    // Create users
    const admin = await prisma.user.create({
        data: {
            userType: 'admin',
            auth: 'auth_admin_123',
            profile: {
                create: {
                    dni: '12345678A',
                    configs: '{"notifications": true, "language": "en"}',
                    birthDate: new Date('1985-03-15')
                }
            }
        }
    });

    const organizer1 = await prisma.user.create({
        data: {
            userType: 'organizer',
            auth: 'auth_organizer_456',
            googleId: 'google_organizer_123',
            profile: {
                create: {
                    dni: '87654321B',
                    configs: '{"notifications": true, "language": "en"}',
                    birthDate: new Date('1990-07-22')
                }
            }
        }
    });

    const organizer2 = await prisma.user.create({
        data: {
            userType: 'organizer',
            auth: 'auth_organizer_789',
            profile: {
                create: {
                    dni: '11223344C',
                    configs: '{"notifications": true, "language": "en"}',
                    birthDate: new Date('1988-11-10')
                }
            }
        }
    });

    const ambassador = await prisma.user.create({
        data: {
            userType: 'ambassador',
            auth: 'auth_ambassador_101',
            profile: {
                create: {
                    dni: '99887766D',
                    configs: '{"notifications": true, "language": "en"}',
                    birthDate: new Date('1992-05-18')
                }
            }
        }
    });

    const customers = await Promise.all([
        prisma.user.create({
            data: {
                userType: 'customer',
                auth: 'auth_customer_201',
                googleId: 'google_customer_456',
                profile: {
                    create: {
                        dni: '55443322E',
                        configs: '{"notifications": true, "language": "en"}',
                        birthDate: new Date('1995-01-08')
                    }
                }
            }
        }),
        prisma.user.create({
            data: {
                userType: 'customer',
                auth: 'auth_customer_202',
                appleId: 'apple_customer_789',
                profile: {
                    create: {
                        dni: '66554433F',
                        configs: '{"notifications": false, "language": "es"}',
                        birthDate: new Date('1993-09-25')
                    }
                }
            }
        }),
        prisma.user.create({
            data: {
                userType: 'customer',
                auth: 'auth_customer_203',
                profile: {
                    create: {
                        dni: '77665544G',
                        configs: '{"notifications": true, "language": "en"}',
                        birthDate: new Date('1991-12-03')
                    }
                }
            }
        })
    ]);

    // Create memberships
    await prisma.membership.create({
        data: {
            organizerId: organizer1.id
        }
    });

    await prisma.membership.create({
        data: {
            organizerId: organizer2.id
        }
    });

    // Create activities
    const activities = await Promise.all([
        prisma.activity.create({
            data: {
                organizerId: organizer1.id,
                categoryId: categories[0].id, // Hiking & Trekking
                date: new Date('2025-10-15'),
                description: 'Guided hike through the stunning mountain trails with breathtaking views and wildlife spotting opportunities.',
                banner: 'https://example.com/mountain-hike-banner.jpg',
                location: 'Rocky Mountain National Park, Colorado',
                startDate: new Date('2025-10-15T08:00:00Z'),
                endDate: new Date('2025-10-15T16:00:00Z'),
                requiresDocumentation: true,
                status: 'active',
                badge: 'mountain-explorer'
            }
        }),
        prisma.activity.create({
            data: {
                organizerId: organizer1.id,
                categoryId: categories[1].id, // Rock Climbing
                date: new Date('2025-10-22'),
                description: 'Beginner-friendly rock climbing session with professional instructors and all equipment provided.',
                banner: 'https://example.com/rock-climbing-banner.jpg',
                location: 'Red Rock Canyon, Nevada',
                startDate: new Date('2025-10-22T09:00:00Z'),
                endDate: new Date('2025-10-22T17:00:00Z'),
                requiresDocumentation: true,
                status: 'active',
                badge: 'rock-warrior'
            }
        }),
        prisma.activity.create({
            data: {
                organizerId: organizer2.id,
                categoryId: categories[2].id, // Water Sports
                date: new Date('2025-11-05'),
                description: 'Thrilling white water rafting adventure suitable for intermediate to advanced participants.',
                banner: 'https://example.com/rafting-banner.jpg',
                location: 'Colorado River, Grand Canyon',
                startDate: new Date('2025-11-05T10:00:00Z'),
                endDate: new Date('2025-11-05T15:00:00Z'),
                requiresDocumentation: false,
                status: 'active',
                badge: 'river-runner'
            }
        }),
        prisma.activity.create({
            data: {
                organizerId: organizer2.id,
                categoryId: categories[3].id, // Mountain Biking
                date: new Date('2025-11-12'),
                description: 'Epic mountain biking trails through forests and alpine meadows with varying difficulty levels.',
                banner: 'https://example.com/mountain-biking-banner.jpg',
                location: 'Moab, Utah',
                startDate: new Date('2025-11-12T07:00:00Z'),
                endDate: new Date('2025-11-12T18:00:00Z'),
                requiresDocumentation: false,
                status: 'active',
                badge: 'trail-blazer'
            }
        }),
        prisma.activity.create({
            data: {
                organizerId: organizer1.id,
                categoryId: categories[4].id, // Camping & Survival
                date: new Date('2025-12-01'),
                description: 'Weekend wilderness survival course including shelter building, fire making, and foraging techniques.',
                banner: 'https://example.com/survival-banner.jpg',
                location: 'Yellowstone National Park, Wyoming',
                startDate: new Date('2025-12-01T14:00:00Z'),
                endDate: new Date('2025-12-03T12:00:00Z'),
                requiresDocumentation: true,
                status: 'draft'
            }
        })
    ]);

    // Create access types for activities
    await Promise.all([
        // Mountain Hike access types
        prisma.accessType.create({
            data: {
                activityId: activities[0].id,
                price: 75.00,
                quantity: 20,
                transferable: true,
                visible: true
            }
        }),
        // Rock Climbing access types
        prisma.accessType.create({
            data: {
                activityId: activities[1].id,
                price: 120.00,
                quantity: 12,
                transferable: false,
                visible: true
            }
        }),
        // White Water Rafting access types
        prisma.accessType.create({
            data: {
                activityId: activities[2].id,
                price: 95.00,
                quantity: 16,
                transferable: true,
                visible: true
            }
        }),
        // Mountain Biking access types
        prisma.accessType.create({
            data: {
                activityId: activities[3].id,
                price: 85.00,
                quantity: 25,
                transferable: true,
                visible: true
            }
        }),
        prisma.accessType.create({
            data: {
                activityId: activities[3].id,
                price: 65.00,
                quantity: 15,
                transferable: true,
                visible: true
            }
        }),
        // Survival Course access types
        prisma.accessType.create({
            data: {
                activityId: activities[4].id,
                price: 250.00,
                quantity: 8,
                transferable: false,
                visible: false
            }
        })
    ]);

    // Create addons
    await Promise.all([
        // Mountain Hike addons
        prisma.addon.create({
            data: {
                activityId: activities[0].id,
                price: 25.00,
                quantity: 30,
                transferable: false,
                visible: true,
                type: 'equipment_rental'
            }
        }),
        prisma.addon.create({
            data: {
                activityId: activities[0].id,
                price: 15.00,
                quantity: 50,
                transferable: false,
                visible: true,
                type: 'lunch_package'
            }
        }),
        // Rock Climbing addons
        prisma.addon.create({
            data: {
                activityId: activities[1].id,
                price: 40.00,
                quantity: 20,
                transferable: false,
                visible: true,
                type: 'premium_gear'
            }
        }),
        // White Water Rafting addons
        prisma.addon.create({
            data: {
                activityId: activities[2].id,
                price: 30.00,
                quantity: 25,
                transferable: false,
                visible: true,
                type: 'photo_package'
            }
        }),
        // Mountain Biking addons
        prisma.addon.create({
            data: {
                activityId: activities[3].id,
                price: 35.00,
                quantity: 40,
                transferable: false,
                visible: true,
                type: 'bike_rental'
            }
        }),
        prisma.addon.create({
            data: {
                activityId: activities[3].id,
                price: 20.00,
                quantity: 30,
                transferable: false,
                visible: true,
                type: 'protective_gear'
            }
        })
    ]);

    // Create orders
    const orders = await Promise.all([
        prisma.order.create({
            data: {
                userId: customers[0].id,
                amount: 100.00,
                service: 'Mountain Hike + Lunch Package',
                total: 100.00,
                date: new Date('2025-09-15'),
                ambassadorId: ambassador.id
            }
        }),
        prisma.order.create({
            data: {
                userId: customers[1].id,
                amount: 160.00,
                service: 'Rock Climbing + Premium Gear',
                total: 160.00,
                date: new Date('2025-09-18')
            }
        }),
        prisma.order.create({
            data: {
                userId: customers[2].id,
                amount: 125.00,
                service: 'White Water Rafting + Photo Package',
                total: 125.00,
                date: new Date('2025-09-20'),
                ambassadorId: ambassador.id
            }
        })
    ]);

    // Create payments
    await Promise.all([
        prisma.payment.create({
            data: {
                orderId: orders[0].id,
                amount: 100.00,
                platform: 'stripe',
                date: new Date('2025-09-15'),
                status: 'completed'
            }
        }),
        prisma.payment.create({
            data: {
                orderId: orders[1].id,
                amount: 160.00,
                platform: 'paypal',
                date: new Date('2025-09-18'),
                status: 'completed'
            }
        }),
        prisma.payment.create({
            data: {
                orderId: orders[2].id,
                amount: 125.00,
                platform: 'stripe',
                date: new Date('2025-09-20'),
                status: 'pending'
            }
        })
    ]);

    console.log('Database seeded successfully!');
    console.log(`Created:`);
    console.log(`- ${categories.length} categories`);
    console.log(`- 1 admin, 2 organizers, 1 ambassador, ${customers.length} customers`);
    console.log(`- ${activities.length} activities`);
    console.log(`- Multiple access types and addons`);
    console.log(`- ${orders.length} orders with payments`);
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
