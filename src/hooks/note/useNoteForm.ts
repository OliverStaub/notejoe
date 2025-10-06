import { useState, useCallback, useEffect } from 'react';
import { Note } from '@/types/note';

interface FormData {
  content: string;
}

export function useNoteForm(initialNote?: Note | null) {
  const [formData, setFormData] = useState<FormData>({
    content: ''
  });

  // Effect to populate form when editing a note
  useEffect(() => {
    if (initialNote) {
      setFormData({
        content: initialNote.content
      });
    } else {
      // Reset form when not editing
      setFormData({
        content: ''
      });
    }
  }, [initialNote]);

  const updateContent = useCallback((value: string) => {
    setFormData({ content: value });
  }, []);

  const resetForm = useCallback(() => {
    setFormData({
      content: ''
    });
  }, []);

  const validateForm = useCallback((): { isValid: boolean; error?: string } => {
    if (!formData.content || formData.content.trim().length === 0) {
      return { isValid: false, error: 'Note content is required' };
    }

    return { isValid: true };
  }, [formData]);

  const getFormDataForSubmit = useCallback(() => {
    return {
      content: formData.content
    };
  }, [formData]);

  return {
    formData,
    updateContent,
    resetForm,
    validateForm,
    getFormDataForSubmit
  };
}
