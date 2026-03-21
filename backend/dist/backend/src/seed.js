"use strict";
/**
 * Database seeding script to create demo users
 * Run from backend directory: ts-node src/seed.ts
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = require("mongoose");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const User_1 = require("./models/User");
const config_1 = __importDefault(require("./config"));
async function seed() {
    try {
        // Connect to MongoDB
        await (0, mongoose_1.connect)(config_1.default.MONGODB_URI);
        console.log('✓ Connected to MongoDB');
        // Clear existing users (optional - comment out if you want to keep existing data)
        // await User.deleteMany({});
        // Hash passwords
        const studentPassword = await bcryptjs_1.default.hash('password123', 10);
        const teacherPassword = await bcryptjs_1.default.hash('teacher123', 10);
        // Create demo users
        const users = await User_1.User.insertMany([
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
        await (0, mongoose_1.disconnect)();
        console.log('\n✓ Seeding completed successfully');
    }
    catch (error) {
        console.error('✗ Seeding failed:', error);
        process.exit(1);
    }
}
seed();
//# sourceMappingURL=seed.js.map