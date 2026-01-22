import { Router } from 'express';
import {
    createTaskSchema,
    updateTaskSchema,
    taskIdParamSchema,
    reorderTasksSchema,
    moveTaskSchema,
} from '@taskflow/shared';
import { tasksService } from '../services/index.js';
import { asyncHandler, validate } from '../middleware/index.js';

const router = Router();

/**
 * POST /api/tasks
 * Create a new task
 */
router.post(
    '/',
    validate(createTaskSchema, 'body'),
    asyncHandler(async (req, res) => {
        const task = await tasksService.create(req.body);
        res.status(201).json({
            data: task,
            meta: { timestamp: new Date().toISOString() },
        });
    })
);

/**
 * GET /api/tasks/:id
 * Get a task by ID
 */
router.get(
    '/:id',
    validate(taskIdParamSchema, 'params'),
    asyncHandler(async (req, res) => {
        const task = await tasksService.getById(req.params.id!);
        res.json({
            data: task,
            meta: { timestamp: new Date().toISOString() },
        });
    })
);

/**
 * PATCH /api/tasks/:id
 * Update a task
 */
router.patch(
    '/:id',
    validate(taskIdParamSchema, 'params'),
    validate(updateTaskSchema, 'body'),
    asyncHandler(async (req, res) => {
        const task = await tasksService.update(req.params.id!, req.body);
        res.json({
            data: task,
            meta: { timestamp: new Date().toISOString() },
        });
    })
);

/**
 * DELETE /api/tasks/:id
 * Delete a task
 */
router.delete(
    '/:id',
    validate(taskIdParamSchema, 'params'),
    asyncHandler(async (req, res) => {
        await tasksService.delete(req.params.id!);
        res.status(204).send();
    })
);

/**
 * POST /api/tasks/reorder
 * Reorder tasks within a list
 */
router.post(
    '/reorder',
    validate(reorderTasksSchema, 'body'),
    asyncHandler(async (req, res) => {
        const result = await tasksService.reorder(req.body);
        res.json({
            data: result,
            meta: { timestamp: new Date().toISOString() },
        });
    })
);

/**
 * POST /api/tasks/:id/move
 * Move a task to a different list
 */
router.post(
    '/:id/move',
    validate(taskIdParamSchema, 'params'),
    validate(moveTaskSchema, 'body'),
    asyncHandler(async (req, res) => {
        const task = await tasksService.move(req.params.id!, req.body);
        res.json({
            data: task,
            meta: { timestamp: new Date().toISOString() },
        });
    })
);

export const tasksRouter = router;
