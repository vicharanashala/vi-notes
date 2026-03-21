"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const ReportController_1 = __importDefault(require("../controllers/ReportController"));
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
/**
 * All report routes require authentication
 */
router.use(auth_1.authenticateToken);
router.get('/', ReportController_1.default.getUserReports.bind(ReportController_1.default));
router.get('/:sessionId', ReportController_1.default.getSessionReport.bind(ReportController_1.default));
exports.default = router;
//# sourceMappingURL=report.js.map