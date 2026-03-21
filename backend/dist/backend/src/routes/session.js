"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const SessionController_1 = __importDefault(require("../controllers/SessionController"));
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
/**
 * All session routes require authentication
 */
router.use(auth_1.authenticateToken);
router.post('/start', SessionController_1.default.startSession.bind(SessionController_1.default));
router.post('/keystroke', SessionController_1.default.submitKeystroke.bind(SessionController_1.default));
router.post('/end', SessionController_1.default.endSession.bind(SessionController_1.default));
router.get('/', SessionController_1.default.getUserSessions.bind(SessionController_1.default));
router.get('/:id', SessionController_1.default.getSession.bind(SessionController_1.default));
exports.default = router;
//# sourceMappingURL=session.js.map