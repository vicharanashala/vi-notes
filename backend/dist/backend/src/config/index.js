"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateConfig = void 0;
const dotenv_1 = __importDefault(require("dotenv"));
// Load environment variables
dotenv_1.default.config();
/**
 * Configuration settings for the backend application
 */
const config = {
    // Server
    PORT: process.env.PORT || 5000,
    NODE_ENV: process.env.NODE_ENV || 'development',
    // Database
    MONGODB_URI: process.env.MONGODB_URI || 'mongodb://localhost:27017/vi-notes',
    // JWT
    JWT_SECRET: process.env.JWT_SECRET || 'your-secret-key-change-in-production',
    JWT_EXPIRATION: process.env.JWT_EXPIRATION || '7d',
    // Google OAuth
    GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID || '',
    GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET || '',
    // URLs
    FRONTEND_URL: process.env.FRONTEND_URL || 'http://localhost:3000',
    ELECTRON_URL: process.env.ELECTRON_URL || 'http://localhost:3001',
    // Analysis thresholds
    AUTHENTICITY_THRESHOLDS: {
        MIN_TYPING_SPEED: 10, // WPM
        MAX_TYPING_SPEED: 150, // WPM
        MIN_VARIANCE_THRESHOLD: 5, // Standard deviation
    },
};
/**
 * Validate required configuration variables
 */
const validateConfig = () => {
    const requiredVars = [
        'MONGODB_URI',
        'JWT_SECRET',
        'GOOGLE_CLIENT_ID',
        'GOOGLE_CLIENT_SECRET',
    ];
    const missing = requiredVars.filter((varName) => !process.env[varName] && config[varName] === '');
    if (missing.length > 0 && config.NODE_ENV === 'production') {
        throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
    }
};
exports.validateConfig = validateConfig;
exports.default = config;
//# sourceMappingURL=index.js.map