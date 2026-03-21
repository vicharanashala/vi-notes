/**
 * Configuration settings for the backend application
 */
declare const config: {
    PORT: string | number;
    NODE_ENV: string;
    MONGODB_URI: string;
    JWT_SECRET: string;
    JWT_EXPIRATION: string;
    GOOGLE_CLIENT_ID: string;
    GOOGLE_CLIENT_SECRET: string;
    FRONTEND_URL: string;
    ELECTRON_URL: string;
    AUTHENTICITY_THRESHOLDS: {
        MIN_TYPING_SPEED: number;
        MAX_TYPING_SPEED: number;
        MIN_VARIANCE_THRESHOLD: number;
    };
};
/**
 * Validate required configuration variables
 */
declare const validateConfig: () => void;
export default config;
export { validateConfig };
//# sourceMappingURL=index.d.ts.map