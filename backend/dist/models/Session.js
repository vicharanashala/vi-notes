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
exports.Session = void 0;
const mongoose_1 = __importStar(require("mongoose"));
const KeystrokeSchema = new mongoose_1.Schema({
    key: String,
    downTime: Number,
    upTime: Number,
    delay: Number,
}, { _id: false });
const PasteEventSchema = new mongoose_1.Schema({
    timestamp: Number,
    textLength: Number,
    position: Number,
}, { _id: false });
const TextSnapshotSchema = new mongoose_1.Schema({
    timestamp: Number,
    content: String,
    wordCount: Number,
}, { _id: false });
const TypingStatsSchema = new mongoose_1.Schema({
    totalKeystrokes: Number,
    averageTypingSpeed: Number,
    stdDeviation: Number,
    backspaceCount: Number,
    deleteCount: Number,
    pasteCount: Number,
    totalPauseDuration: Number,
    averagePauseDuration: Number,
    averageKeyInterval: Number,
}, { _id: false });
const SessionSchema = new mongoose_1.Schema({
    userId: {
        type: String,
        required: true,
        ref: 'User',
    },
    content: {
        type: String,
        default: '',
    },
    keystrokes: [KeystrokeSchema],
    textSnapshots: [TextSnapshotSchema],
    pasteEvents: [PasteEventSchema],
    startTime: {
        type: Date,
        default: Date.now,
    },
    endTime: Date,
    typingStats: TypingStatsSchema,
    authenticityScore: Number,
    flags: [String],
}, { timestamps: true });
// Index for faster queries
SessionSchema.index({ userId: 1, createdAt: -1 });
exports.Session = mongoose_1.default.model('Session', SessionSchema);
//# sourceMappingURL=Session.js.map