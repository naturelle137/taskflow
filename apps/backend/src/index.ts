import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import pinoHttp from 'pino-http';
import pino from 'pino';

import { appConfig } from './config.js';
import { apiRouter } from './routes/index.js';
import { errorHandler, notFoundHandler } from './middleware/index.js';

// Create logger
const logger = pino({
    name: 'taskflow-api',
    level: appConfig.logLevel,
});

// Create Express app
const app = express();

// Security middleware
app.use(helmet());

// CORS configuration
app.use(
    cors({
        origin: appConfig.corsOrigin,
        methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization'],
        credentials: true,
    })
);

// Request logging
app.use(
    pinoHttp({
        logger,
        autoLogging: {
            ignore: (req) => req.url === '/api/health',
        },
    })
);

// Body parsing
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

// API routes
app.use('/api', apiRouter);

// 404 handler
app.use(notFoundHandler);

// Error handler
app.use(errorHandler);

// Start server
const server = app.listen(appConfig.port, () => {
    logger.info(
        {
            port: appConfig.port,
            env: appConfig.nodeEnv,
            corsOrigin: appConfig.corsOrigin,
        },
        `TaskFlow API server started on port ${appConfig.port}`
    );
});

// Graceful shutdown
process.on('SIGTERM', () => {
    logger.info('SIGTERM received, shutting down gracefully');
    server.close(() => {
        logger.info('Server closed');
        process.exit(0);
    });
});

process.on('SIGINT', () => {
    logger.info('SIGINT received, shutting down gracefully');
    server.close(() => {
        logger.info('Server closed');
        process.exit(0);
    });
});

export { app };
