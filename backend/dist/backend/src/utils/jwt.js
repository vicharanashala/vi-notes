"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.extractUserIdFromToken = exports.verifyToken = exports.generateToken = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const config_1 = __importDefault(require("../config"));
/**
 * Generate JWT token for authenticated users
 */
const generateToken = (userId) => {
    return jsonwebtoken_1.default.sign({ userId }, config_1.default.JWT_SECRET, {
        expiresIn: config_1.default.JWT_EXPIRATION,
    });
};
exports.generateToken = generateToken;
/**
 * Verify JWT token and extract user ID
 */
const verifyToken = (token) => {
    try {
        const decoded = jsonwebtoken_1.default.verify(token, config_1.default.JWT_SECRET);
        return decoded;
    }
    catch (error) {
        return null;
    }
};
exports.verifyToken = verifyToken;
/**
 * Extract user ID from JWT token (without verification)
 */
const extractUserIdFromToken = (token) => {
    try {
        const decoded = jsonwebtoken_1.default.decode(token);
        return decoded?.userId || null;
    }
    catch (error) {
        return null;
    }
};
exports.extractUserIdFromToken = extractUserIdFromToken;
//# sourceMappingURL=jwt.js.map