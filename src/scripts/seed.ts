import 'reflect-metadata';
import { randomUUID } from 'crypto';
import { initializeDatabase, AppDataSource } from '../config/database';
import { UserEntity } from '../shared/infrastructure/database/entities/UserEntity';
import { MonthlyUsageEntity } from '../shared/infrastructure/database/entities/MonthlyUsageEntity';
import { SubscriptionBundleEntity } from '../shared/infrastructure/database/entities/SubscriptionBundleEntity';

async function seed() {
  // eslint-disable-next-line no-console
  console.log('🌱 Starting database seeding...');

  await initializeDatabase();

  const userRepo = AppDataSource.getRepository(UserEntity);
  const usageRepo = AppDataSource.getRepository(MonthlyUsageEntity);
  const subscriptionRepo = AppDataSource.getRepository(SubscriptionBundleEntity);

  // Create test users
  const users = [
    { id: randomUUID(), email: 'user1@example.com' },
    { id: randomUUID(), email: 'user2@example.com' },
    { id: randomUUID(), email: 'user3@example.com' },
  ];

  // eslint-disable-next-line no-console
  console.log('Creating users...');
  for (const userData of users) {
    const user = userRepo.create(userData);
    await userRepo.save(user);
    // eslint-disable-next-line no-console
    console.log(`✅ Created user: ${user.email} (${user.id})`);

    // Create monthly usage for each user
    const usage = usageRepo.create({
      id: randomUUID(),
      userId: user.id,
      freeMessagesUsed: 0,
      lastResetDate: new Date(),
    });
    await usageRepo.save(usage);
  }

  // Create sample subscriptions
  // eslint-disable-next-line no-console
  console.log('\nCreating sample subscriptions...');

  // User 1: Basic subscription
  const basicSub = subscriptionRepo.create({
    id: randomUUID(),
    userId: users[0].id,
    tier: 'BASIC',
    maxMessages: 10,
    remainingMessages: 10,
    price: 9.99,
    billingCycle: 'MONTHLY',
    autoRenew: true,
    isActive: true,
    startDate: new Date(),
    endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
    renewalDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    paymentStatus: 'SUCCESS',
  });
  await subscriptionRepo.save(basicSub);
  // eslint-disable-next-line no-console
  console.log(`✅ Created BASIC subscription for user1@example.com`);

  // User 2: Pro subscription
  const proSub = subscriptionRepo.create({
    id: randomUUID(),
    userId: users[1].id,
    tier: 'PRO',
    maxMessages: 100,
    remainingMessages: 100,
    price: 29.99,
    billingCycle: 'MONTHLY',
    autoRenew: true,
    isActive: true,
    startDate: new Date(),
    endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    renewalDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    paymentStatus: 'SUCCESS',
  });
  await subscriptionRepo.save(proSub);
  // eslint-disable-next-line no-console
  console.log(`✅ Created PRO subscription for user2@example.com`);

  // User 3: Enterprise subscription
  const enterpriseSub = subscriptionRepo.create({
    id: randomUUID(),
    userId: users[2].id,
    tier: 'ENTERPRISE',
    maxMessages: null,
    remainingMessages: null,
    price: 99.99,
    billingCycle: 'YEARLY',
    autoRenew: true,
    isActive: true,
    startDate: new Date(),
    endDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 365 days from now
    renewalDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
    paymentStatus: 'SUCCESS',
  });
  await subscriptionRepo.save(enterpriseSub);
  // eslint-disable-next-line no-console
  console.log(`✅ Created ENTERPRISE subscription for user3@example.com`);

  // eslint-disable-next-line no-console
  console.log('\n✨ Database seeding completed!');
  // eslint-disable-next-line no-console
  console.log('\n📋 Test Users:');
  users.forEach((user) => {
    // eslint-disable-next-line no-console
    console.log(`   - ${user.email}: ${user.id}`);
  });

  await AppDataSource.destroy();
  process.exit(0);
}

seed().catch((error) => {
  // eslint-disable-next-line no-console
  console.error('❌ Seeding failed:', error);
  process.exit(1);
});
