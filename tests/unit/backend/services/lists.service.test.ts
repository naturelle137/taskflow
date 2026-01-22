import { describe, it, expect, beforeEach, vi } from 'vitest';
import type { CreateListInput, UpdateListInput } from '@taskflow/shared';

// Mock the repository
const mockListsRepository = {
    findAll: vi.fn(),
    findById: vi.fn(),
    findByIdWithTaskCount: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
    exists: vi.fn(),
};

// Simple service implementation for testing
const listsService = {
    async getAll() {
        return mockListsRepository.findAll();
    },

    async getById(id: string) {
        const list = await mockListsRepository.findByIdWithTaskCount(id);
        if (!list) {
            throw new Error(`List with ID ${id} not found`);
        }
        return list;
    },

    async create(input: CreateListInput) {
        return mockListsRepository.create({
            name: input.name,
            color: input.color || '#6366f1',
            sortMode: input.sortMode || 'custom',
        });
    },

    async update(id: string, input: UpdateListInput) {
        const existing = await mockListsRepository.findById(id);
        if (!existing) {
            throw new Error(`List with ID ${id} not found`);
        }
        return mockListsRepository.update(id, input);
    },

    async delete(id: string) {
        const exists = await mockListsRepository.exists(id);
        if (!exists) {
            throw new Error(`List with ID ${id} not found`);
        }
        return mockListsRepository.delete(id);
    },
};

describe('ListsService', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    describe('getAll', () => {
        it('should return all lists with task counts', async () => {
            const mockLists = [
                { id: '1', name: 'Inbox', color: '#6366f1', sortMode: 'custom', taskCount: 5 },
                { id: '2', name: 'Work', color: '#10b981', sortMode: 'date', taskCount: 3 },
            ];
            mockListsRepository.findAll.mockResolvedValue(mockLists);

            const result = await listsService.getAll();

            expect(result).toEqual(mockLists);
            expect(mockListsRepository.findAll).toHaveBeenCalledOnce();
        });

        it('should return empty array when no lists exist', async () => {
            mockListsRepository.findAll.mockResolvedValue([]);

            const result = await listsService.getAll();

            expect(result).toEqual([]);
        });
    });

    describe('getById', () => {
        it('should return a list by ID', async () => {
            const mockList = {
                id: '1',
                name: 'Inbox',
                color: '#6366f1',
                sortMode: 'custom',
                taskCount: 5,
            };
            mockListsRepository.findByIdWithTaskCount.mockResolvedValue(mockList);

            const result = await listsService.getById('1');

            expect(result).toEqual(mockList);
            expect(mockListsRepository.findByIdWithTaskCount).toHaveBeenCalledWith('1');
        });

        it('should throw error when list not found', async () => {
            mockListsRepository.findByIdWithTaskCount.mockResolvedValue(undefined);

            await expect(listsService.getById('nonexistent')).rejects.toThrow(
                'List with ID nonexistent not found'
            );
        });
    });

    describe('create', () => {
        it('should create a list with provided values', async () => {
            const input: CreateListInput = { name: 'New List', color: '#ef4444', sortMode: 'date' };
            const mockCreated = { id: '3', ...input };
            mockListsRepository.create.mockResolvedValue(mockCreated);

            const result = await listsService.create(input);

            expect(result).toEqual(mockCreated);
            expect(mockListsRepository.create).toHaveBeenCalledWith({
                name: 'New List',
                color: '#ef4444',
                sortMode: 'date',
            });
        });

        it('should use default values when not provided', async () => {
            const input: CreateListInput = { name: 'Simple List' };
            const mockCreated = {
                id: '4',
                name: 'Simple List',
                color: '#6366f1',
                sortMode: 'custom',
            };
            mockListsRepository.create.mockResolvedValue(mockCreated);

            await listsService.create(input);

            expect(mockListsRepository.create).toHaveBeenCalledWith({
                name: 'Simple List',
                color: '#6366f1',
                sortMode: 'custom',
            });
        });
    });

    describe('update', () => {
        it('should update an existing list', async () => {
            const mockExisting = { id: '1', name: 'Old Name', color: '#6366f1', sortMode: 'custom' };
            const mockUpdated = { ...mockExisting, name: 'New Name' };
            mockListsRepository.findById.mockResolvedValue(mockExisting);
            mockListsRepository.update.mockResolvedValue(mockUpdated);

            const result = await listsService.update('1', { name: 'New Name' });

            expect(result).toEqual(mockUpdated);
            expect(mockListsRepository.update).toHaveBeenCalledWith('1', { name: 'New Name' });
        });

        it('should throw error when updating non-existent list', async () => {
            mockListsRepository.findById.mockResolvedValue(undefined);

            await expect(listsService.update('nonexistent', { name: 'Test' })).rejects.toThrow(
                'List with ID nonexistent not found'
            );
        });
    });

    describe('delete', () => {
        it('should delete an existing list', async () => {
            mockListsRepository.exists.mockResolvedValue(true);
            mockListsRepository.delete.mockResolvedValue(true);

            await listsService.delete('1');

            expect(mockListsRepository.delete).toHaveBeenCalledWith('1');
        });

        it('should throw error when deleting non-existent list', async () => {
            mockListsRepository.exists.mockResolvedValue(false);

            await expect(listsService.delete('nonexistent')).rejects.toThrow(
                'List with ID nonexistent not found'
            );
        });
    });
});
