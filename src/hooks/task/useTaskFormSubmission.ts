'use client';

import { useState } from 'react';
import { useTaskOperations } from './useTaskOperations';
import { useTaskForm } from './useTaskForm';
import { Task } from '@/types/task';

interface UseTaskFormSubmissionOptions {
  onTaskAdded: () => void;
  onClose: () => void;
  editingTask?: Task | null;
}

export function useTaskFormSubmission({ onTaskAdded, onClose, editingTask }: UseTaskFormSubmissionOptions) {
  const [loading, setLoading] = useState(false);
  const { createTask, updateTask } = useTaskOperations();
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
      } else {
        // Create new task
        const taskData = getFormDataForSubmit();
        await createTask(taskData);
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
