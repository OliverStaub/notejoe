'use client';

import { useState } from 'react';
import { useTaskOperations } from './useTaskOperations';
import { useTaskForm } from './useTaskForm';

interface UseTaskFormSubmissionOptions {
  onTaskAdded: () => void;
  onClose: () => void;
}

export function useTaskFormSubmission({ onTaskAdded, onClose }: UseTaskFormSubmissionOptions) {
  const [loading, setLoading] = useState(false);
  const { createTask } = useTaskOperations();
  const taskForm = useTaskForm();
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
      const taskData = getFormDataForSubmit();
      await createTask(taskData);

      // Reset form and close
      resetForm();
      onClose();
      onTaskAdded();
      
    } catch (error) {
      console.error('Error creating task:', error);
      alert('Failed to create task. Please try again.');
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
