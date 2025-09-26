'use client';

import { useState, useEffect } from 'react';
import { Category } from '@/types/budget';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  Plus, 
  Trash2, 
  Edit2, 
  Save,
  X,
  Tag
} from 'lucide-react';
import { useCategoriesOperations } from '@/hooks/useCategoriesOperations';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export function CategoriesManager() {
  const {
    loading,
    error,
    fetchCategories,
    createCategory,
    updateCategory,
    deleteCategory,
    initializeDefaultCategories
  } = useCategoriesOperations();
  
  const [categories, setCategories] = useState<Category[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({
    name: '',
    type: 'non-recurring' as 'recurring' | 'non-recurring' | 'income',
    subcategories: [] as string[]
  });
  const [newSubcategory, setNewSubcategory] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [newForm, setNewForm] = useState({
    name: '',
    type: 'non-recurring' as 'recurring' | 'non-recurring' | 'income',
    subcategories: [] as string[]
  });
  const [newFormSubcategory, setNewFormSubcategory] = useState('');
  
  // Load categories on mount
  useEffect(() => {
    const loadCategories = async () => {
      const data = await fetchCategories();
      setCategories(data);
      
      // If no categories exist, offer to initialize defaults
      if (data.length === 0) {
        const shouldInit = window.confirm('No categories found. Would you like to create default categories?');
        if (shouldInit) {
          const success = await initializeDefaultCategories();
          if (success) {
            const newData = await fetchCategories();
            setCategories(newData);
          }
        }
      }
    };
    
    loadCategories();
  }, [fetchCategories, initializeDefaultCategories]);
  
  const handleEdit = (category: Category) => {
    setEditingId(category.$id);
    setEditForm({
      name: category.name,
      type: category.type,
      subcategories: category.subcategories || []
    });
    setNewSubcategory('');
  };
  
  const handleCancelEdit = () => {
    setEditingId(null);
    setEditForm({
      name: '',
      type: 'non-recurring',
      subcategories: []
    });
    setNewSubcategory('');
  };
  
  const handleSaveEdit = async (categoryId: string) => {
    const updated = await updateCategory(categoryId, editForm);
    if (updated) {
      // Refresh all categories from the database
      const data = await fetchCategories();
      setCategories(data);
      handleCancelEdit();
    }
  };
  
  const handleDelete = async (categoryId: string) => {
    if (!window.confirm('Are you sure you want to delete this category?')) {
      return;
    }
    
    const success = await deleteCategory(categoryId);
    if (success) {
      // Refresh all categories from the database
      const data = await fetchCategories();
      setCategories(data);
    }
  };
  
  const handleAddSubcategory = () => {
    if (newSubcategory.trim()) {
      setEditForm(prev => ({
        ...prev,
        subcategories: [...prev.subcategories, newSubcategory.trim()]
      }));
      setNewSubcategory('');
    }
  };
  
  const handleRemoveSubcategory = (index: number) => {
    setEditForm(prev => ({
      ...prev,
      subcategories: prev.subcategories.filter((_, i) => i !== index)
    }));
  };
  
  const handleCreateNew = async () => {
    if (!newForm.name.trim()) return;
    
    const created = await createCategory(
      newForm.name,
      newForm.type,
      newForm.subcategories
    );
    
    if (created) {
      // Refresh all categories from the database
      const data = await fetchCategories();
      setCategories(data);
      setNewForm({
        name: '',
        type: 'non-recurring',
        subcategories: []
      });
      setNewFormSubcategory('');
      setIsCreating(false);
    }
  };
  
  const handleAddNewFormSubcategory = () => {
    if (newFormSubcategory.trim()) {
      setNewForm(prev => ({
        ...prev,
        subcategories: [...prev.subcategories, newFormSubcategory.trim()]
      }));
      setNewFormSubcategory('');
    }
  };
  
  const handleRemoveNewFormSubcategory = (index: number) => {
    setNewForm(prev => ({
      ...prev,
      subcategories: prev.subcategories.filter((_, i) => i !== index)
    }));
  };
  
  const groupedCategories = {
    income: categories.filter(c => c.type === 'income'),
    recurring: categories.filter(c => c.type === 'recurring'),
    'non-recurring': categories.filter(c => c.type === 'non-recurring')
  };
  
  return (
    <div className="space-y-6">
      {/* Add New Category Button */}
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">Transaction Categories</h3>
        {!isCreating && (
          <Button
            onClick={() => setIsCreating(true)}
            size="sm"
            className="gap-2"
          >
            <Plus className="h-4 w-4" />
            Add Category
          </Button>
        )}
      </div>
      
      {/* New Category Form */}
      {isCreating && (
        <div className="border rounded-lg p-4 space-y-4 bg-accent/50">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="new-name">Category Name</Label>
              <Input
                id="new-name"
                value={newForm.name}
                onChange={(e) => setNewForm(prev => ({ ...prev, name: e.target.value }))}
                placeholder="e.g., Utilities"
              />
            </div>
            <div>
              <Label htmlFor="new-type">Type</Label>
              <Select
                value={newForm.type}
                onValueChange={(value) => setNewForm(prev => ({ 
                  ...prev, 
                  type: value as 'recurring' | 'non-recurring' | 'income'
                }))}
              >
                <SelectTrigger id="new-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="income">Income</SelectItem>
                  <SelectItem value="recurring">Recurring Expense</SelectItem>
                  <SelectItem value="non-recurring">Non-recurring Expense</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          
          {/* Subcategories */}
          <div>
            <Label>Subcategories</Label>
            <div className="flex gap-2 mt-2">
              <Input
                value={newFormSubcategory}
                onChange={(e) => setNewFormSubcategory(e.target.value)}
                placeholder="Add subcategory"
                onKeyPress={(e) => e.key === 'Enter' && handleAddNewFormSubcategory()}
              />
              <Button 
                type="button" 
                size="sm"
                onClick={handleAddNewFormSubcategory}
              >
                Add
              </Button>
            </div>
            {newForm.subcategories.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {newForm.subcategories.map((sub, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-1 px-2 py-1 bg-background rounded-md border"
                  >
                    <Tag className="h-3 w-3" />
                    <span className="text-sm">{sub}</span>
                    <button
                      onClick={() => handleRemoveNewFormSubcategory(index)}
                      className="ml-1 hover:text-destructive"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
          
          {/* Action Buttons */}
          <div className="flex gap-2 justify-end">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setIsCreating(false);
                setNewForm({ name: '', type: 'non-recurring', subcategories: [] });
                setNewFormSubcategory('');
              }}
            >
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={handleCreateNew}
              disabled={!newForm.name.trim() || loading}
            >
              Create Category
            </Button>
          </div>
        </div>
      )}
      
      {/* Error Display */}
      {error && (
        <div className="text-sm text-destructive bg-destructive/10 p-2 rounded">
          {error}
        </div>
      )}
      
      {/* Categories List by Type */}
      <div className="space-y-6">
        {/* Income Categories */}
        {groupedCategories.income.length > 0 && (
          <div>
            <h4 className="text-sm font-medium text-muted-foreground mb-3">Income Categories</h4>
            <div className="space-y-2">
              {groupedCategories.income.map(category => (
                <CategoryItem
                  key={category.$id}
                  category={category}
                  isEditing={editingId === category.$id}
                  editForm={editForm}
                  newSubcategory={newSubcategory}
                  onEdit={() => handleEdit(category)}
                  onSave={() => handleSaveEdit(category.$id)}
                  onCancel={handleCancelEdit}
                  onDelete={() => handleDelete(category.$id)}
                  onEditFormChange={setEditForm}
                  onNewSubcategoryChange={setNewSubcategory}
                  onAddSubcategory={handleAddSubcategory}
                  onRemoveSubcategory={handleRemoveSubcategory}
                  loading={loading}
                />
              ))}
            </div>
          </div>
        )}
        
        {/* Recurring Expense Categories */}
        {groupedCategories.recurring.length > 0 && (
          <div>
            <h4 className="text-sm font-medium text-muted-foreground mb-3">Recurring Expenses</h4>
            <div className="space-y-2">
              {groupedCategories.recurring.map(category => (
                <CategoryItem
                  key={category.$id}
                  category={category}
                  isEditing={editingId === category.$id}
                  editForm={editForm}
                  newSubcategory={newSubcategory}
                  onEdit={() => handleEdit(category)}
                  onSave={() => handleSaveEdit(category.$id)}
                  onCancel={handleCancelEdit}
                  onDelete={() => handleDelete(category.$id)}
                  onEditFormChange={setEditForm}
                  onNewSubcategoryChange={setNewSubcategory}
                  onAddSubcategory={handleAddSubcategory}
                  onRemoveSubcategory={handleRemoveSubcategory}
                  loading={loading}
                />
              ))}
            </div>
          </div>
        )}
        
        {/* Non-recurring Expense Categories */}
        {groupedCategories['non-recurring'].length > 0 && (
          <div>
            <h4 className="text-sm font-medium text-muted-foreground mb-3">Non-recurring Expenses</h4>
            <div className="space-y-2">
              {groupedCategories['non-recurring'].map(category => (
                <CategoryItem
                  key={category.$id}
                  category={category}
                  isEditing={editingId === category.$id}
                  editForm={editForm}
                  newSubcategory={newSubcategory}
                  onEdit={() => handleEdit(category)}
                  onSave={() => handleSaveEdit(category.$id)}
                  onCancel={handleCancelEdit}
                  onDelete={() => handleDelete(category.$id)}
                  onEditFormChange={setEditForm}
                  onNewSubcategoryChange={setNewSubcategory}
                  onAddSubcategory={handleAddSubcategory}
                  onRemoveSubcategory={handleRemoveSubcategory}
                  loading={loading}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// Category Item Component
interface CategoryItemProps {
  category: Category;
  isEditing: boolean;
  editForm: {
    name: string;
    type: 'recurring' | 'non-recurring' | 'income';
    subcategories: string[];
  };
  newSubcategory: string;
  onEdit: () => void;
  onSave: () => void;
  onCancel: () => void;
  onDelete: () => void;
  onEditFormChange: (form: {
    name: string;
    type: 'recurring' | 'non-recurring' | 'income';
    subcategories: string[];
  }) => void;
  onNewSubcategoryChange: (value: string) => void;
  onAddSubcategory: () => void;
  onRemoveSubcategory: (index: number) => void;
  loading: boolean;
}

function CategoryItem({
  category,
  isEditing,
  editForm,
  newSubcategory,
  onEdit,
  onSave,
  onCancel,
  onDelete,
  onEditFormChange,
  onNewSubcategoryChange,
  onAddSubcategory,
  onRemoveSubcategory,
  loading
}: CategoryItemProps) {
  if (isEditing) {
    return (
      <div className="border rounded-lg p-4 space-y-4 bg-accent/50">
        <div className="flex gap-4">
          <Input
            value={editForm.name}
            onChange={(e) => onEditFormChange({ ...editForm, name: e.target.value })}
            placeholder="Category name"
            className="flex-1"
          />
          <Select
            value={editForm.type}
            onValueChange={(value) => onEditFormChange({ 
              ...editForm, 
              type: value as 'recurring' | 'non-recurring' | 'income'
            })}
          >
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="income">Income</SelectItem>
              <SelectItem value="recurring">Recurring</SelectItem>
              <SelectItem value="non-recurring">Non-recurring</SelectItem>
            </SelectContent>
          </Select>
        </div>
        
        {/* Subcategories Edit */}
        <div>
          <Label className="text-xs">Subcategories</Label>
          <div className="flex gap-2 mt-2">
            <Input
              value={newSubcategory}
              onChange={(e) => onNewSubcategoryChange(e.target.value)}
              placeholder="Add subcategory"
              onKeyPress={(e) => e.key === 'Enter' && onAddSubcategory()}
              className="flex-1"
            />
            <Button 
              type="button" 
              size="sm"
              onClick={onAddSubcategory}
            >
              Add
            </Button>
          </div>
          {editForm.subcategories.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-2">
              {editForm.subcategories.map((sub, index) => (
                <div
                  key={index}
                  className="flex items-center gap-1 px-2 py-1 bg-background rounded-md border"
                >
                  <Tag className="h-3 w-3" />
                  <span className="text-sm">{sub}</span>
                  <button
                    onClick={() => onRemoveSubcategory(index)}
                    className="ml-1 hover:text-destructive"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
        
        <div className="flex gap-2 justify-end">
          <Button
            variant="outline"
            size="sm"
            onClick={onCancel}
          >
            <X className="h-4 w-4" />
          </Button>
          <Button
            size="sm"
            onClick={onSave}
            disabled={!editForm.name.trim() || loading}
          >
            <Save className="h-4 w-4" />
          </Button>
        </div>
      </div>
    );
  }
  
  return (
    <div className="border rounded-lg p-4 hover:bg-accent/30 transition-colors">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <h5 className="font-medium">{category.name}</h5>
          {category.subcategories && category.subcategories.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-2">
              {category.subcategories.map((sub, index) => (
                <span
                  key={index}
                  className="inline-flex items-center gap-1 px-2 py-1 bg-accent text-xs rounded-md"
                >
                  <Tag className="h-3 w-3" />
                  {sub}
                </span>
              ))}
            </div>
          )}
        </div>
        <div className="flex gap-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={onEdit}
          >
            <Edit2 className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={onDelete}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
