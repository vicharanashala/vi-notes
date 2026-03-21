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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const config_1 = __importStar(require("./config"));
const database_1 = require("./config/database");
const auth_1 = require("./middleware/auth");
const auth_2 = __importDefault(require("./routes/auth"));
const session_1 = __importDefault(require("./routes/session"));
const report_1 = __importDefault(require("./routes/report"));
/**
 * Initialize Express application
 */
const createApp = () => {
    const app = (0, express_1.default)();
    // Middleware
    app.use(auth_1.corsMiddleware);
    app.use(express_1.default.json({ limit: '10mb' }));
    app.use(express_1.default.urlencoded({ limit: '10mb', extended: true }));
    // Request logging
    app.use((req, res, next) => {
        console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
        next();
    });
    // Health check
    app.get('/health', (req, res) => {
        res.json({ status: 'ok' });
    });
    // Routes
    app.use('/api/auth', auth_2.default);
    app.use('/api/session', session_1.default);
    app.use('/api/reports', report_1.default);
    // 404 handler
    app.use((req, res) => {
        console.log(`[404] ${req.method} ${req.path}`);
        res.status(404).json({ error: `Route not found: ${req.method} ${req.path}` });
    });
    // Error handling
    app.use(auth_1.errorHandler);
    return app;
};
/**
 * Start the server
 */
const startServer = async () => {
    try {
        // Validate configuration
        (0, config_1.validateConfig)();
        // Connect to database
        await (0, database_1.connectDB)();
        // Create and start app
        const app = createApp();
        const PORT = config_1.default.PORT;
        app.listen(PORT, () => {
            console.log(`🚀 Server running at http://localhost:${PORT}`);
            console.log(`Environment: ${config_1.default.NODE_ENV}`);
        });
    }
    catch (error) {
        console.error('Failed to start server:', error);
        process.exit(1);
    }
};
// Start server if this is the main module
if (require.main === module) {
    startServer();
}
exports.default = createApp;
//# sourceMappingURL=index.js.map