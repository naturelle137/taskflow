import { Router } from 'express';
import {
    createListSchema,
    updateListSchema,
    listIdParamSchema,
    listTasksQuerySchema,
} from '@taskflow/shared';
import { listsService, tasksService } from '../services/index.js';
import { asyncHandler, validate } from '../middleware/index.js';

const router = Router();

/**
 * GET /api/lists
 * Get all lists with task counts
 */
router.get(
    '/',
    asyncHandler(async (_req, res) => {
        const lists = await listsService.getAll();
        res.json({
            data: lists,
            meta: { timestamp: new Date().toISOString() },
        });
    })
);

/**
 * POST /api/lists
 * Create a new list
 */
router.post(
    '/',
    validate(createListSchema, 'body'),
    asyncHandler(async (req, res) => {
        const list = await listsService.create(req.body);
        res.status(201).json({
            data: list,
            meta: { timestamp: new Date().toISOString() },
        });
    })
);

/**
 * GET /api/lists/:id
 * Get a list by ID
 */
router.get(
    '/:id',
    validate(listIdParamSchema, 'params'),
    asyncHandler(async (req, res) => {
        const list = await listsService.getById(req.params.id!);
        res.json({
            data: list,
            meta: { timestamp: new Date().toISOString() },
        });
    })
);

/**
 * PATCH /api/lists/:id
 * Update a list
 */
router.patch(
    '/:id',
    validate(listIdParamSchema, 'params'),
    validate(updateListSchema, 'body'),
    asyncHandler(async (req, res) => {
        const list = await listsService.update(req.params.id!, req.body);
        res.json({
            data: list,
            meta: { timestamp: new Date().toISOString() },
        });
    })
);

/**
 * DELETE /api/lists/:id
 * Delete a list
 */
router.delete(
    '/:id',
    validate(listIdParamSchema, 'params'),
    asyncHandler(async (req, res) => {
        await listsService.delete(req.params.id!);
        res.status(204).send();
    })
);

/**
 * GET /api/lists/:id/tasks
 * Get tasks in a list
 */
router.get(
    '/:id/tasks',
    validate(listIdParamSchema, 'params'),
    validate(listTasksQuerySchema, 'query'),
    asyncHandler(async (req, res) => {
        const tasks = await tasksService.getByListId(req.params.id!, {
            sortMode: req.query.sort as 'custom' | 'date' | 'alphabetical' | undefined,
            completed: req.query.completed as boolean | undefined,
        });
        res.json({
            data: tasks,
            meta: { timestamp: new Date().toISOString() },
        });
    })
);

export const listsRouter = router;
