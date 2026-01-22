import { Router } from 'express';
import { listsRouter } from './lists.js';
import { tasksRouter } from './tasks.js';
import { db } from '../db/index.js';
import { sql } from 'drizzle-orm';

const router = Router();

// Health check endpoint
router.get('/health', async (_req, res) => {
    try {
        // Check database connection
        await db.execute(sql`SELECT 1`);

        res.json({
            status: 'healthy',
            version: process.env.npm_package_version || '0.0.1',
            timestamp: new Date().toISOString(),
            checks: {
                database: 'ok',
                caldav: 'disabled', // Will be 'ok' when CalDAV is enabled
            },
        });
    } catch (error) {
        res.status(503).json({
            status: 'unhealthy',
            timestamp: new Date().toISOString(),
            checks: {
                database: 'failed',
                caldav: 'disabled',
            },
        });
    }
});

// Mount routers
router.use('/lists', listsRouter);
router.use('/tasks', tasksRouter);

export { router as apiRouter };
