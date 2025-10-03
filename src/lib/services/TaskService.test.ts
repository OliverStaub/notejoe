import { describe, it, expect, beforeEach, vi } from 'vitest';
import { TaskService } from './TaskService';
import { ITaskRepository } from '../repositories/interfaces/ITaskRepository';
import { ITaskCollectionRepository } from '../repositories/interfaces/ITaskCollectionRepository';
import { Task } from '@/types/task';

/**
 * Mock implementation of ITaskRepository
 * This allows us to test TaskService without hitting the real database
 */
const createMockTaskRepo = (): ITaskRepository => ({
  findById: vi.fn(),
  findByUserId: vi.fn(),
  findByIds: vi.fn(),
  getMaxGlobalOrder: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  delete: vi.fn(),
});

/**
 * Mock implementation of ITaskCollectionRepository
 */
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

describe('TaskService', () => {
  let taskService: TaskService;
  let mockTaskRepo: ITaskRepository;
  let mockTaskCollectionRepo: ITaskCollectionRepository;

  // Setup runs before each test
  beforeEach(() => {
    mockTaskRepo = createMockTaskRepo();
    mockTaskCollectionRepo = createMockTaskCollectionRepo();
    taskService = new TaskService(mockTaskRepo, mockTaskCollectionRepo);
  });

  describe('createTask', () => {
    it('should calculate next global_order and create task', async () => {
      // Arrange - setup test data
      const userId = 'user123';
      const taskData = {
        title: 'Test Task',
        description: 'Test description',
        estimated_time: 30,
        deadline: '2025-10-10',
        tags: 'work,urgent',
      };

      // Mock repository methods
      vi.mocked(mockTaskRepo.getMaxGlobalOrder).mockResolvedValue(5); // Current max order is 5
      vi.mocked(mockTaskRepo.create).mockResolvedValue({
        $id: 'task123',
        ...taskData,
        state: 'new',
        user_id: userId,
        global_order: 6,
        $createdAt: '2025-10-03',
        $updatedAt: '2025-10-03',
      } as Task);

      // Act - call the method we're testing
      const result = await taskService.createTask(taskData, userId);

      // Assert - verify the results
      expect(mockTaskRepo.getMaxGlobalOrder).toHaveBeenCalledWith(userId);
      expect(mockTaskRepo.create).toHaveBeenCalledWith({
        ...taskData,
        state: 'new',
        user_id: userId,
        global_order: 6, // Should be max + 1
      });
      expect(result.global_order).toBe(6);
      expect(result.state).toBe('new');
    });

    it('should reject task with estimated_time less than 5 minutes', async () => {
      // Arrange
      const userId = 'user123';
      const invalidTaskData = {
        title: 'Invalid Task',
        estimated_time: 3, // Too short!
        deadline: '2025-10-10',
      };

      // Act & Assert - expect the promise to reject with specific error
      await expect(
        taskService.createTask(invalidTaskData, userId)
      ).rejects.toThrow('Estimated time must be at least 5 minutes');

      // Verify repository was never called (validation failed first)
      expect(mockTaskRepo.create).not.toHaveBeenCalled();
    });

    it('should reject task with empty title', async () => {
      // Arrange
      const userId = 'user123';
      const invalidTaskData = {
        title: '   ', // Empty/whitespace only
        estimated_time: 30,
        deadline: '2025-10-10',
      };

      // Act & Assert
      await expect(
        taskService.createTask(invalidTaskData, userId)
      ).rejects.toThrow('Task title is required');

      expect(mockTaskRepo.create).not.toHaveBeenCalled();
    });
  });

  describe('getUserTasks', () => {
    it('should fetch only active tasks for user', async () => {
      // Arrange
      const userId = 'user123';
      const mockTasks: Task[] = [
        {
          $id: 'task1',
          title: 'Task 1',
          estimated_time: 30,
          deadline: '2025-10-10',
          state: 'new',
          user_id: userId,
          global_order: 0,
          $createdAt: '2025-10-03',
          $updatedAt: '2025-10-03',
        },
        {
          $id: 'task2',
          title: 'Task 2',
          estimated_time: 60,
          deadline: '2025-10-11',
          state: 'new',
          user_id: userId,
          global_order: 1,
          $createdAt: '2025-10-03',
          $updatedAt: '2025-10-03',
        },
      ];

      vi.mocked(mockTaskRepo.findByUserId).mockResolvedValue(mockTasks);

      // Act
      const result = await taskService.getUserTasks(userId);

      // Assert
      expect(mockTaskRepo.findByUserId).toHaveBeenCalledWith(userId, 'new');
      expect(result).toEqual(mockTasks);
      expect(result).toHaveLength(2);
    });
  });

  describe('markTaskAsDone', () => {
    it('should update task state to done', async () => {
      // Arrange
      const taskId = 'task123';
      const updatedTask: Task = {
        $id: taskId,
        title: 'Completed Task',
        estimated_time: 30,
        deadline: '2025-10-10',
        state: 'done',
        user_id: 'user123',
        global_order: 0,
        $createdAt: '2025-10-03',
        $updatedAt: '2025-10-03',
      };

      vi.mocked(mockTaskRepo.update).mockResolvedValue(updatedTask);

      // Act
      const result = await taskService.markTaskAsDone(taskId);

      // Assert
      expect(mockTaskRepo.update).toHaveBeenCalledWith(taskId, { state: 'done' });
      expect(result.state).toBe('done');
    });
  });
});
