'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Collection, CollectionWithChildren } from '@/types/collection';
import { useCollections } from '@/hooks/useCollections';

const formSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100),
  parent_id: z.string().optional(),
  color: z.string().optional(),
  icon: z.string().optional()
});

type FormValues = z.infer<typeof formSchema>;

interface CollectionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  collection?: Collection;
  collections: CollectionWithChildren[];
  onSuccess?: () => void;
}

export function CollectionDialog({
  open,
  onOpenChange,
  collection,
  collections,
  onSuccess
}: CollectionDialogProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { createCollection, updateCollection } = useCollections();
  const isEditing = !!collection;
  
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      parent_id: undefined,
      color: undefined,
      icon: undefined
    }
  });
  
  // Reset form when collection changes
  useEffect(() => {
    if (collection) {
      form.reset({
        name: collection.name,
        parent_id: collection.parent_id,
        color: collection.color,
        icon: collection.icon
      });
    } else {
      form.reset({
        name: '',
        parent_id: undefined,
        color: undefined,
        icon: undefined
      });
    }
  }, [collection, form]);
  
  const onSubmit = async (values: FormValues) => {
    try {
      setIsSubmitting(true);
      
      if (isEditing) {
        await updateCollection(collection.$id, values);
      } else {
        await createCollection(values);
      }
      
      onSuccess?.();
      onOpenChange(false);
      form.reset();
    } catch (error) {
      console.error('Failed to save collection:', error);
      alert(`Failed to ${isEditing ? 'update' : 'create'} collection`);
    } finally {
      setIsSubmitting(false);
    }
  };
  
  // Get available parent collections (exclude system collections and current collection if editing)
  const availableParents = collections.filter(col => {
    // Can't be a parent of itself
    if (collection && col.$id === collection.$id) return false;
    // Can't have system collections as parents
    if (col.collection_type === 'system') return false;
    // Can't have subcollections as parents (only one level deep)
    if (col.parent_id) return false;
    return true;
  });
  
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? 'Edit Collection' : 'Create Collection'}
          </DialogTitle>
          <DialogDescription>
            {isEditing 
              ? 'Update the collection details below.'
              : 'Create a new collection to organize your tasks.'}
          </DialogDescription>
        </DialogHeader>
        
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="Collection name" 
                      {...field}
                      autoFocus
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="parent_id"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Parent Collection (Optional)</FormLabel>
                  <Select 
                    onValueChange={field.onChange} 
                    value={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a parent collection" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="none">None (Top level)</SelectItem>
                      {availableParents.map((parent) => (
                        <SelectItem key={parent.$id} value={parent.$id}>
                          {parent.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <div className="flex justify-end space-x-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting 
                  ? (isEditing ? 'Updating...' : 'Creating...') 
                  : (isEditing ? 'Update' : 'Create')}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
