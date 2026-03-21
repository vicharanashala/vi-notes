/**
 * Database seeding script to create demo users
 * Run from backend directory: ts-node src/seed.ts
 */

import { connect, disconnect } from 'mongoose';
import bcrypt from 'bcryptjs';
import { User } from './models/User';
import config from './config';

async function seed() {
  try {
    // Connect to MongoDB
    await connect(config.MONGODB_URI as string);
    console.log('✓ Connected to MongoDB');

    // Clear existing users (optional - comment out if you want to keep existing data)
    // await User.deleteMany({});

    // Hash passwords
    const studentPassword = await bcrypt.hash('password123', 10);
    const teacherPassword = await bcrypt.hash('teacher123', 10);

    // Create demo users
    const users = await User.insertMany([
      {
        name: 'Demo Student',
        email: 'demo@example.com',
        password: studentPassword,
        role: 'student',
      },
      {
        name: 'Demo Teacher',
        email: 'teacher@example.com',
        password: teacherPassword,
        role: 'teacher',
      },
      {
        name: 'John Doe',
        email: 'john@example.com',
        password: studentPassword,
        role: 'student',
      },
      {
        name: 'Jane Smith',
        email: 'jane@example.com',
        password: studentPassword,
        role: 'student',
      },
    ]);

    console.log('✓ Created demo users:');
    users.forEach((user) => {
      console.log(`  - ${user.email} (${user.role})`);
    });

    console.log('\n📌 Demo Credentials:');
    console.log('  Email: demo@example.com');
    console.log('  Password: password123');
    console.log('  Role: Student');
    console.log('\n  Email: teacher@example.com');
    console.log('  Password: teacher123');
    console.log('  Role: Teacher');

    await disconnect();
    console.log('\n✓ Seeding completed successfully');
  } catch (error) {
    console.error('✗ Seeding failed:', error);
    process.exit(1);
  }
}

seed();
