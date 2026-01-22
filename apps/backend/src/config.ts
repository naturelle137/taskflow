import { config } from 'dotenv';

// Load environment variables
config();

export const appConfig = {
    // Server
    port: parseInt(process.env.PORT || '3000', 10),
    nodeEnv: process.env.NODE_ENV || 'development',

    // Database
    databaseUrl: process.env.DATABASE_URL || 'postgresql://taskflow:taskflow@localhost:5432/taskflow',

    // CORS
    corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',

    // Logging
    logLevel: process.env.LOG_LEVEL || 'info',

    // Feature flags
    features: {
        caldavEnabled: process.env.CALDAV_ENABLED === 'true',
    },
} as const;

export type AppConfig = typeof appConfig;
