import { useState, useCallback, useEffect } from 'react';
import { Task } from '@/types/task';

interface FormData {
  title: string;
  description: string;
  estimatedTime: string;
  deadline: string;
}

export function useTaskForm(initialTask?: Task | null) {
  const [formData, setFormData] = useState<FormData>({
    title: '',
    description: '',
    estimatedTime: '',
    deadline: ''
  });
  
  const [currentTag, setCurrentTag] = useState('');
  const [tagList, setTagList] = useState<string[]>([]);
  const [currentCollection, setCurrentCollection] = useState('');
  const [collectionList, setCollectionList] = useState<Array<{ id: string; name: string }>>([]);
  const [estimatedTimeError, setEstimatedTimeError] = useState('');

  // Effect to populate form when editing a task
  useEffect(() => {
    if (initialTask) {
      setFormData({
        title: initialTask.title,
        description: initialTask.description || '',
        estimatedTime: initialTask.estimated_time.toString(),
        deadline: initialTask.deadline
      });
      setTagList(initialTask.tags ? initialTask.tags.split(',') : []);
    } else {
      // Reset form when not editing - set default deadline to one week from now
      const oneWeekFromNow = new Date();
      oneWeekFromNow.setDate(oneWeekFromNow.getDate() + 7);
      const defaultDeadline = oneWeekFromNow.toISOString();

      setFormData({
        title: '',
        description: '',
        estimatedTime: '',
        deadline: defaultDeadline
      });
      setTagList([]);
    }
    setEstimatedTimeError('');
  }, [initialTask]);

  const updateFormField = useCallback((field: keyof FormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  }, []);

  const handleEstimatedTimeChange = useCallback((value: string) => {
    updateFormField('estimatedTime', value);
    
    // Real-time validation
    if (value === '') {
      setEstimatedTimeError('');
    } else {
      const timeNum = parseInt(value);
      if (isNaN(timeNum) || timeNum < 5) {
        setEstimatedTimeError('Minimum 5 minutes required');
      } else {
        setEstimatedTimeError('');
      }
    }
  }, [updateFormField]);

  const addTag = useCallback(() => {
    const trimmedTag = currentTag.trim();
    if (trimmedTag && !tagList.includes(trimmedTag)) {
      setTagList(prev => [...prev, trimmedTag]);
      setCurrentTag('');
    }
  }, [currentTag, tagList]);

  const removeTag = useCallback((tagToRemove: string) => {
    setTagList(prev => prev.filter(tag => tag !== tagToRemove));
  }, []);

  const addCollection = useCallback((collection: { id: string; name: string }) => {
    if (!collectionList.find(c => c.id === collection.id)) {
      setCollectionList(prev => [...prev, collection]);
      setCurrentCollection('');
    }
  }, [collectionList]);

  const removeCollection = useCallback((collectionId: string) => {
    setCollectionList(prev => prev.filter(c => c.id !== collectionId));
  }, []);

  const setCollectionListDirect = useCallback((collections: Array<{ id: string; name: string }>) => {
    setCollectionList(collections);
  }, []);

  const setTagListDirect = useCallback((tags: string[]) => {
    setTagList(tags);
  }, []);

  const resetForm = useCallback(() => {
    // Calculate one week from now
    const oneWeekFromNow = new Date();
    oneWeekFromNow.setDate(oneWeekFromNow.getDate() + 7);
    const defaultDeadline = oneWeekFromNow.toISOString();

    setFormData({
      title: '',
      description: '',
      estimatedTime: '',
      deadline: defaultDeadline
    });
    setTagList([]);
    setCurrentTag('');
    setCollectionList([]);
    setCurrentCollection('');
    setEstimatedTimeError('');
  }, []);

  const validateForm = useCallback((): { isValid: boolean; error?: string } => {
    if (!formData.title || !formData.estimatedTime || !formData.deadline) {
      return { isValid: false, error: 'Please fill in all required fields' };
    }

    const estimatedTimeNum = parseInt(formData.estimatedTime);
    if (isNaN(estimatedTimeNum) || estimatedTimeNum < 5) {
      return { isValid: false, error: 'Minimum 5 minutes required' };
    }

    if (!formData.deadline || isNaN(Date.parse(formData.deadline))) {
      return { isValid: false, error: 'Please select a valid deadline date' };
    }

    return { isValid: true };
  }, [formData]);

  const getFormDataForSubmit = useCallback(() => {
    return {
      title: formData.title,
      description: formData.description || undefined,
      estimated_time: parseInt(formData.estimatedTime),
      deadline: formData.deadline,
      tags: tagList.join(',') || undefined,
      state: 'new' as const
    };
  }, [formData, tagList]);

  return {
    formData,
    currentTag,
    tagList,
    currentCollection,
    collectionList,
    estimatedTimeError,
    updateFormField,
    handleEstimatedTimeChange,
    setCurrentTag,
    addTag,
    removeTag,
    setTagList: setTagListDirect,
    setCurrentCollection,
    addCollection,
    removeCollection,
    setCollectionList: setCollectionListDirect,
    resetForm,
    validateForm,
    getFormDataForSubmit
  };
}
