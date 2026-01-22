import type { Request, Response, NextFunction } from 'express';
import { ZodError, type ZodSchema } from 'zod';
import pino from 'pino';

const logger = pino({ name: 'error-handler' });

/**
 * Custom application error class
 */
export class AppError extends Error {
    constructor(
        public code: string,
        message: string,
        public statusCode: number = 500,
        public details?: Array<{ field?: string; message: string }>
    ) {
        super(message);
        this.name = 'AppError';
    }
}

/**
 * Format error response
 */
function formatErrorResponse(
    code: string,
    message: string,
    details?: Array<{ field?: string; message: string }>
) {
    return {
        error: {
            code,
            message,
            ...(details && { details }),
        },
        meta: {
            timestamp: new Date().toISOString(),
        },
    };
}

/**
 * Global error handler middleware
 */
export function errorHandler(err: Error, req: Request, res: Response, _next: NextFunction) {
    // Handle Zod validation errors
    if (err instanceof ZodError) {
        const details = err.errors.map((e) => ({
            field: e.path.join('.'),
            message: e.message,
        }));

        res.status(400).json(formatErrorResponse('VALIDATION_ERROR', 'Invalid input data', details));
        return;
    }

    // Handle custom application errors
    if (err instanceof AppError) {
        res.status(err.statusCode).json(formatErrorResponse(err.code, err.message, err.details));
        return;
    }

    // Log unexpected errors
    logger.error({ err, path: req.path, method: req.method }, 'Unexpected error');

    // Handle unexpected errors
    res.status(500).json(
        formatErrorResponse(
            'INTERNAL_ERROR',
            process.env.NODE_ENV === 'production' ? 'An unexpected error occurred' : err.message
        )
    );
}

/**
 * Async handler wrapper to catch promise rejections
 */
export function asyncHandler(
    fn: (req: Request, res: Response, next: NextFunction) => Promise<void>
) {
    return (req: Request, res: Response, next: NextFunction) => {
        Promise.resolve(fn(req, res, next)).catch(next);
    };
}

/**
 * Validation middleware factory
 */
export function validate<T>(schema: ZodSchema<T>, source: 'body' | 'params' | 'query' = 'body') {
    return (req: Request, _res: Response, next: NextFunction) => {
        try {
            const data = schema.parse(req[source]);
            req[source] = data as typeof req[typeof source];
            next();
        } catch (err) {
            next(err);
        }
    };
}

/**
 * Not found handler
 */
export function notFoundHandler(req: Request, res: Response) {
    res.status(404).json(formatErrorResponse('NOT_FOUND', `Route ${req.method} ${req.path} not found`));
}
