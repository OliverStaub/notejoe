'use client';

import { useState } from 'react';
import { useTaskOperations } from './useTaskOperations';
import { useTaskForm } from './useTaskForm';
import { useCollections } from '../useCollections';
import { Task } from '@/types/task';

interface UseTaskFormSubmissionOptions {
  onTaskAdded: () => void;
  onClose: () => void;
  editingTask?: Task | null;
  backlogCollectionId?: string;
  selectedCollections?: string[];
}

export function useTaskFormSubmission({ onTaskAdded, onClose, editingTask, backlogCollectionId, selectedCollections = [] }: UseTaskFormSubmissionOptions) {
  const [loading, setLoading] = useState(false);
  const { createTask, updateTask } = useTaskOperations();
  const { addTaskToCollection, syncTaskCollections } = useCollections();
  const taskForm = useTaskForm(editingTask);
  const { validateForm, getFormDataForSubmit, resetForm } = taskForm;

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) {
      e.preventDefault();
    }

    const validation = validateForm();
    if (!validation.isValid) {
      alert(validation.error);
      return;
    }

    try {
      setLoading(true);

      if (editingTask) {
        // Update existing task
        const taskData = getFormDataForSubmit();
        await updateTask(editingTask.$id, taskData);

        // Sync collections for the edited task
        await syncTaskCollections(editingTask.$id, selectedCollections);
      } else {
        // Create new task
        const taskData = getFormDataForSubmit();
        const newTask = await createTask(taskData);

        // Add task to selected collections only
        for (const collectionId of selectedCollections) {
          await addTaskToCollection(newTask.$id, collectionId);
        }
      }

      // Reset form and close
      resetForm();
      onClose();
      onTaskAdded();

    } catch (error) {
      console.error('Error saving task:', error);
      alert(`Failed to ${editingTask ? 'update' : 'create'} task. Please try again.`);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    resetForm();
    onClose();
  };

  return {
    ...taskForm,
    loading,
    handleSubmit,
    handleCancel,
  };
}
