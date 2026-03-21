/**
 * Migration script to drop old Google OAuth index and seed demo users
 */

import { connect, disconnect } from 'mongoose';
import { User } from './models/User';
import bcrypt from 'bcryptjs';
import config from './config';

async function migrate() {
  try {
    // Connect to MongoDB
    await connect(config.MONGODB_URI as string);
    console.log('✓ Connected to MongoDB');

    // Drop the old googleId index if it exists
    try {
      await User.collection.dropIndex('googleId_1');
      console.log('✓ Dropped old googleId index');
    } catch (e: any) {
      if (e.message.includes('index not found')) {
        console.log('  (googleId index already removed)');
      } else {
        throw e;
      }
    }

    // Drop all old users
    await User.deleteMany({});
    console.log('✓ Cleared old users from database');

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

    console.log('\n✓ Created demo users:');
    users.forEach((user) => {
      console.log(`  - ${user.email} (${user.role})`);
    });

    console.log('\n📌 Demo Credentials:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('  Email: demo@example.com');
    console.log('  Password: password123');
    console.log('  Role: Student');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('  Email: teacher@example.com');
    console.log('  Password: teacher123');
    console.log('  Role: Teacher');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

    await disconnect();
    console.log('\n✓ Migration completed successfully!');
    console.log('\nNow you can login with the demo credentials above.');
  } catch (error) {
    console.error('✗ Migration failed:', error);
    process.exit(1);
  }
}

migrate();
