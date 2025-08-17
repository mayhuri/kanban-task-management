'use client';

import { useState, useEffect } from 'react';
import { useApp } from '@/context/AppContext';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import { Textarea } from '../ui/Textarea';
import { Modal } from '../ui/Modal';

interface TaskFormProps {
  isOpen: boolean;
  onClose: () => void;
  boardId: string;
  columnId?: string;
  task?: {
    id: string;
    title: string;
    description?: string;
    columnId: string;
  };
}

export function TaskForm({ isOpen, onClose, boardId, columnId, task }: TaskFormProps) {
  const { createTask, updateTask, columns, loading } = useApp();
  const [formData, setFormData] = useState({
    title: task?.title || '',
    description: task?.description || '',
    columnId: task?.columnId || columnId || '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const isEditing = !!task;

  // Update form data when task or columnId props change
  useEffect(() => {
    setFormData({
      title: task?.title || '',
      description: task?.description || '',
      columnId: task?.columnId || columnId || '',
    });
    setErrors({});
  }, [task, columnId]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.title.trim()) {
      newErrors.title = 'Task title is required';
    } else if (formData.title.length > 200) {
      newErrors.title = 'Task title must be less than 200 characters';
    }
    
    if (formData.description.length > 1000) {
      newErrors.description = 'Description must be less than 1000 characters';
    }

    if (!formData.columnId) {
      newErrors.columnId = 'Please select a column';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      // Force trigger validation errors to be visible
      const newErrors: Record<string, string> = {};
      
      if (!formData.title.trim()) {
        newErrors.title = 'Task title is required';
      } else if (formData.title.length > 200) {
        newErrors.title = 'Task title must be less than 200 characters';
      }
      
      if (formData.description.length > 1000) {
        newErrors.description = 'Description must be less than 1000 characters';
      }

      if (!formData.columnId) {
        newErrors.columnId = 'Please select a column';
      }
      
      setErrors(newErrors);
      return;
    }

    try {
      if (isEditing && task) {
        await updateTask(task.id, {
          title: formData.title,
          description: formData.description,
          columnId: formData.columnId,
        });
      } else {
        await createTask(boardId, {
          title: formData.title,
          description: formData.description,
          columnId: formData.columnId,
        });
      }
      
      onClose();
      setFormData({ title: '', description: '', columnId: '' });
      setErrors({});
    } catch (error) {
      // Error is handled by the context
      console.error('Failed to save task:', error);
    }
  };

  const handleClose = () => {
    onClose();
    setFormData({ title: '', description: '', columnId: columnId || '' });
    setErrors({});
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={isEditing ? 'Edit Task' : 'Add New Task'}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Task Title"
          value={formData.title}
          onChange={(e) => {
            setFormData({ ...formData, title: e.target.value });
            // Clear error when user starts typing
            if (errors.title) {
              setErrors({ ...errors, title: '' });
            }
          }}
          onBlur={() => {
            // Validate on blur
            if (!formData.title.trim()) {
              setErrors({ ...errors, title: 'Task title is required' });
            } else if (formData.title.length > 200) {
              setErrors({ ...errors, title: 'Task title must be less than 200 characters' });
            }
          }}
          placeholder="Enter task title..."
          error={errors.title}
          required
        />
        
        <Textarea
          label="Description (Optional)"
          value={formData.description}
          onChange={(e) => {
            setFormData({ ...formData, description: e.target.value });
            // Clear error when user starts typing
            if (errors.description) {
              setErrors({ ...errors, description: '' });
            }
          }}
          onBlur={() => {
            // Validate on blur
            if (formData.description.length > 1000) {
              setErrors({ ...errors, description: 'Description must be less than 1000 characters' });
            }
          }}
          placeholder="Enter task description..."
          rows={3}
          error={errors.description}
        />

        <Select
          label="Column"
          value={formData.columnId}
          onChange={(e) => {
            setFormData({ ...formData, columnId: e.target.value });
            // Clear error when user selects a column
            if (errors.columnId) {
              setErrors({ ...errors, columnId: '' });
            }
          }}
          error={errors.columnId}
          required
          options={[
            { value: '', label: 'Select a column' },
            ...columns.map((column) => ({
              value: column.id,
              label: column.name
            }))
          ]}
        />
        
        <div className="flex justify-end space-x-3 pt-4">
          <Button
            type="button"
            variant="ghost"
            onClick={handleClose}
            disabled={loading}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={loading}
          >
            {loading ? 'Saving...' : (isEditing ? 'Update Task' : 'Add Task')}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
