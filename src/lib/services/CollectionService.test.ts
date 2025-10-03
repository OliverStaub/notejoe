import { describe, it, expect, beforeEach, vi } from 'vitest';
import { CollectionService } from './CollectionService';
import { ICollectionRepository } from '../repositories/interfaces/ICollectionRepository';
import { ITaskCollectionRepository } from '../repositories/interfaces/ITaskCollectionRepository';
import { Collection } from '@/types/collection';

/**
 * Mock implementations
 */
const createMockCollectionRepo = (): ICollectionRepository => ({
  findById: vi.fn(),
  findByUserId: vi.fn(),
  findSystemCollection: vi.fn(),
  findByParentId: vi.fn(),
  getMaxDisplayOrder: vi.fn(),
  hasCollections: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  delete: vi.fn(),
});

const createMockTaskCollectionRepo = (): ITaskCollectionRepository => ({
  findByCollectionId: vi.fn(),
  findByTaskId: vi.fn(),
  exists: vi.fn(),
  getMaxDisplayOrder: vi.fn(),
  countTasksInCollection: vi.fn(),
  create: vi.fn(),
  updateDisplayOrder: vi.fn(),
  delete: vi.fn(),
  deleteByTaskId: vi.fn(),
  deleteByCollectionId: vi.fn(),
});

describe('CollectionService', () => {
  let collectionService: CollectionService;
  let mockCollectionRepo: ICollectionRepository;
  let mockTaskCollectionRepo: ITaskCollectionRepository;

  beforeEach(() => {
    mockCollectionRepo = createMockCollectionRepo();
    mockTaskCollectionRepo = createMockTaskCollectionRepo();
    collectionService = new CollectionService(mockCollectionRepo, mockTaskCollectionRepo);
  });

  describe('createCollection', () => {
    it('should calculate next display_order and create user collection', async () => {
      // Arrange
      const userId = 'user123';
      const collectionData = {
        name: 'My Projects',
        color: 'blue',
        icon: 'folder',
      };

      // Mock: highest display_order is 11
      vi.mocked(mockCollectionRepo.getMaxDisplayOrder).mockResolvedValue(11);
      vi.mocked(mockCollectionRepo.create).mockResolvedValue({
        $id: 'col123',
        name: 'My Projects',
        user_id: userId,
        collection_type: 'user',
        display_order: 12,
        color: 'blue',
        icon: 'folder',
        is_expanded: true,
        $createdAt: '2025-10-03',
        $updatedAt: '2025-10-03',
      } as Collection);

      // Act
      const result = await collectionService.createCollection(collectionData, userId);

      // Assert
      expect(mockCollectionRepo.getMaxDisplayOrder).toHaveBeenCalledWith(userId);
      expect(mockCollectionRepo.create).toHaveBeenCalledWith({
        name: 'My Projects',
        user_id: userId,
        collection_type: 'user',
        display_order: 12, // max + 1
        parent_id: undefined,
        color: 'blue',
        icon: 'folder',
        is_expanded: true,
      });
      expect(result.display_order).toBe(12);
      expect(result.collection_type).toBe('user');
    });

    it('should reject collection with empty name', async () => {
      // Arrange
      const userId = 'user123';
      const invalidData = {
        name: '   ', // Empty/whitespace
      };

      // Act & Assert
      await expect(
        collectionService.createCollection(invalidData, userId)
      ).rejects.toThrow('Collection name is required');

      expect(mockCollectionRepo.create).not.toHaveBeenCalled();
    });
  });

  describe('deleteCollection', () => {
    it('should prevent deletion of system collections', async () => {
      // Arrange
      const systemCollection: Collection = {
        $id: 'col123',
        name: 'Backlog',
        user_id: 'user123',
        collection_type: 'system', // System collection!
        collection_key: 'backlog',
        display_order: 0,
        is_expanded: true,
        $createdAt: '2025-10-03',
        $updatedAt: '2025-10-03',
      };

      vi.mocked(mockCollectionRepo.findById).mockResolvedValue(systemCollection);

      // Act & Assert
      await expect(
        collectionService.deleteCollection('col123')
      ).rejects.toThrow('Cannot delete system collections');

      // Verify delete was never called
      expect(mockCollectionRepo.delete).not.toHaveBeenCalled();
    });

    it('should prevent deletion of collection with tasks', async () => {
      // Arrange
      const userCollection: Collection = {
        $id: 'col123',
        name: 'My Collection',
        user_id: 'user123',
        collection_type: 'user',
        display_order: 10,
        is_expanded: true,
        $createdAt: '2025-10-03',
        $updatedAt: '2025-10-03',
      };

      vi.mocked(mockCollectionRepo.findById).mockResolvedValue(userCollection);
      vi.mocked(mockTaskCollectionRepo.countTasksInCollection).mockResolvedValue(3); // Has 3 tasks

      // Act & Assert
      await expect(
        collectionService.deleteCollection('col123')
      ).rejects.toThrow('Cannot delete collection with tasks');

      expect(mockCollectionRepo.delete).not.toHaveBeenCalled();
    });

    it('should successfully delete empty user collection', async () => {
      // Arrange
      const userCollection: Collection = {
        $id: 'col123',
        name: 'Empty Collection',
        user_id: 'user123',
        collection_type: 'user',
        display_order: 10,
        is_expanded: true,
        $createdAt: '2025-10-03',
        $updatedAt: '2025-10-03',
      };

      vi.mocked(mockCollectionRepo.findById).mockResolvedValue(userCollection);
      vi.mocked(mockTaskCollectionRepo.countTasksInCollection).mockResolvedValue(0); // No tasks
      vi.mocked(mockCollectionRepo.findByParentId).mockResolvedValue([]); // No subcollections

      // Act
      await collectionService.deleteCollection('col123');

      // Assert
      expect(mockCollectionRepo.delete).toHaveBeenCalledWith('col123');
    });
  });

  describe('addTaskToCollection', () => {
    it('should prevent adding task that already exists in collection', async () => {
      // Arrange
      const taskId = 'task123';
      const collectionId = 'col123';
      const userId = 'user123';

      vi.mocked(mockTaskCollectionRepo.exists).mockResolvedValue(true); // Already exists

      // Act & Assert
      await expect(
        collectionService.addTaskToCollection(taskId, collectionId, userId)
      ).rejects.toThrow('Task is already in this collection');

      expect(mockTaskCollectionRepo.create).not.toHaveBeenCalled();
    });
  });

  describe('initializeUserCollections', () => {
    it('should create 3 system collections for new user', async () => {
      // Arrange
      const userId = 'newuser123';
      vi.mocked(mockCollectionRepo.hasCollections).mockResolvedValue(false); // New user
      vi.mocked(mockCollectionRepo.create).mockImplementation(async (data) => ({
        $id: 'col_' + data.collection_key,
        ...data,
        $createdAt: '2025-10-03',
        $updatedAt: '2025-10-03',
      } as Collection));

      // Act
      await collectionService.initializeUserCollections(userId);

      // Assert
      expect(mockCollectionRepo.hasCollections).toHaveBeenCalledWith(userId);
      expect(mockCollectionRepo.create).toHaveBeenCalledTimes(3); // Backlog, Today, This Sprint

      // Verify Backlog was created with correct data
      expect(mockCollectionRepo.create).toHaveBeenCalledWith(
        expect.objectContaining({
          name: 'Backlog',
          collection_type: 'system',
          collection_key: 'backlog',
          display_order: 0,
        })
      );
    });

    it('should skip initialization if user already has collections', async () => {
      // Arrange
      const userId = 'existinguser123';
      vi.mocked(mockCollectionRepo.hasCollections).mockResolvedValue(true); // Already has collections

      // Act
      await collectionService.initializeUserCollections(userId);

      // Assert
      expect(mockCollectionRepo.hasCollections).toHaveBeenCalledWith(userId);
      expect(mockCollectionRepo.create).not.toHaveBeenCalled(); // Should not create new ones
    });
  });
});
