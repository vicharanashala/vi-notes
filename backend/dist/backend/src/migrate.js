"use strict";
/**
 * Migration script to drop old Google OAuth index and seed demo users
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = require("mongoose");
const User_1 = require("./models/User");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const config_1 = __importDefault(require("./config"));
async function migrate() {
    try {
        // Connect to MongoDB
        await (0, mongoose_1.connect)(config_1.default.MONGODB_URI);
        console.log('✓ Connected to MongoDB');
        // Drop the old googleId index if it exists
        try {
            await User_1.User.collection.dropIndex('googleId_1');
            console.log('✓ Dropped old googleId index');
        }
        catch (e) {
            if (e.message.includes('index not found')) {
                console.log('  (googleId index already removed)');
            }
            else {
                throw e;
            }
        }
        // Drop all old users
        await User_1.User.deleteMany({});
        console.log('✓ Cleared old users from database');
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
        await (0, mongoose_1.disconnect)();
        console.log('\n✓ Migration completed successfully!');
        console.log('\nNow you can login with the demo credentials above.');
    }
    catch (error) {
        console.error('✗ Migration failed:', error);
        process.exit(1);
    }
}
migrate();
//# sourceMappingURL=migrate.js.map