"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const AuthController_1 = __importDefault(require("../controllers/AuthController"));
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
/**
 * Public routes
 */
router.post('/register', AuthController_1.default.register.bind(AuthController_1.default));
router.post('/login', AuthController_1.default.login.bind(AuthController_1.default));
/**
 * Protected routes
 */
router.get('/user', auth_1.authenticateToken, AuthController_1.default.getUser.bind(AuthController_1.default));
router.put('/role', auth_1.authenticateToken, AuthController_1.default.updateRole.bind(AuthController_1.default));
exports.default = router;
//# sourceMappingURL=auth.js.map