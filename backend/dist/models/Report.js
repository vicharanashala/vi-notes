"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.Report = void 0;
const mongoose_1 = __importStar(require("mongoose"));
const MetricsSchema = new mongoose_1.Schema({
    typingConsistency: Number,
    pausePatterns: Number,
    editFrequency: Number,
    pasteUsage: Number,
}, { _id: false });
const FlagSchema = new mongoose_1.Schema({
    type: String,
    severity: {
        type: String,
        enum: ['low', 'medium', 'high'],
    },
    description: String,
}, { _id: false });
const AnalysisResultSchema = new mongoose_1.Schema({
    authenticityScore: Number,
    flags: [FlagSchema],
    summary: String,
    metrics: MetricsSchema,
}, { _id: false });
const ReportSchema = new mongoose_1.Schema({
    userId: {
        type: String,
        required: true,
        ref: 'User',
    },
    sessionId: {
        type: String,
        required: true,
        ref: 'Session',
    },
    analysisResult: {
        type: AnalysisResultSchema,
        required: true,
    },
}, { timestamps: true });
// Index for faster queries
ReportSchema.index({ userId: 1, createdAt: -1 });
ReportSchema.index({ sessionId: 1 });
exports.Report = mongoose_1.default.model('Report', ReportSchema);
//# sourceMappingURL=Report.js.map