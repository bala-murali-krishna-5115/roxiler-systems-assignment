import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Clean existing tables
  await prisma.rating.deleteMany();
  await prisma.store.deleteMany();
  await prisma.user.deleteMany();

  const hashedPassword = await bcrypt.hash('Password123!', 10);

  // 1. Create System Admin
  const admin = await prisma.user.create({
    data: {
      name: 'System Administrator Account', // 28 chars (min 20 required)
      email: 'admin@roxiler.com',
      password: hashedPassword,
      address: '100 Global Technology Boulevard, Suite 900, Innovation City, NY 10001',
      role: 'ADMIN',
    },
  });

  // 2. Create Store Owners
  const owner1 = await prisma.user.create({
    data: {
      name: 'Store Owner One Manager Account', // 32 chars
      email: 'owner1@roxiler.com',
      password: hashedPassword,
      address: '250 Commerce Square, Retail Avenue, San Francisco, CA 94103',
      role: 'STORE_OWNER',
    },
  });

  const owner2 = await prisma.user.create({
    data: {
      name: 'Store Owner Two Manager Account', // 32 chars
      email: 'owner2@roxiler.com',
      password: hashedPassword,
      address: '480 Marketplace Center, Broadway Drive, Chicago, IL 60601',
      role: 'STORE_OWNER',
    },
  });

  // 3. Create Normal Users
  const user1 = await prisma.user.create({
    data: {
      name: 'Regular Customer User Account One', // 33 chars
      email: 'user1@roxiler.com',
      password: hashedPassword,
      address: '124 Suburban Street, Maple Heights, Seattle, WA 98101',
      role: 'NORMAL_USER',
    },
  });

  const user2 = await prisma.user.create({
    data: {
      name: 'Regular Customer User Account Two', // 33 chars
      email: 'user2@roxiler.com',
      password: hashedPassword,
      address: '567 Highland Park Drive, Apt 4B, Austin, TX 78701',
      role: 'NORMAL_USER',
    },
  });

  const user3 = await prisma.user.create({
    data: {
      name: 'Regular Customer User Account Three', // 35 chars
      email: 'user3@roxiler.com',
      password: hashedPassword,
      address: '890 Ocean View Boulevard, Suite 12, Miami, FL 33101',
      role: 'NORMAL_USER',
    },
  });

  // 4. Create Stores
  const store1 = await prisma.store.create({
    data: {
      name: 'Apex Electronics Hub',
      email: 'contact@apexelectronics.com',
      address: '250 Commerce Square, Retail Avenue, San Francisco, CA 94103',
      ownerId: owner1.id,
    },
  });

  const store2 = await prisma.store.create({
    data: {
      name: 'Urban Coffee & Bakery',
      email: 'info@urbancoffee.com',
      address: '480 Marketplace Center, Broadway Drive, Chicago, IL 60601',
      ownerId: owner2.id,
    },
  });

  // 5. Create Ratings
  await prisma.rating.createMany({
    data: [
      { value: 5, userId: user1.id, storeId: store1.id },
      { value: 4, userId: user2.id, storeId: store1.id },
      { value: 3, userId: user3.id, storeId: store1.id },
      { value: 5, userId: user1.id, storeId: store2.id },
      { value: 4, userId: user3.id, storeId: store2.id },
    ],
  });

  console.log('Seeding completed successfully!');
  console.log('Demo Credentials:');
  console.log(' - Admin: admin@roxiler.com / Password123!');
  console.log(' - Store Owner 1: owner1@roxiler.com / Password123!');
  console.log(' - Store Owner 2: owner2@roxiler.com / Password123!');
  console.log(' - Normal User 1: user1@roxiler.com / Password123!');
  console.log(' - Normal User 2: user2@roxiler.com / Password123!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
