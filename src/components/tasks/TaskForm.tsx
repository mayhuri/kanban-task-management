'use client';

import { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { TaskStatus } from '@/lib/db/schema';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Modal } from '@/components/ui/Modal';

interface TaskFormProps {
  isOpen: boolean;
  onClose: () => void;
  boardId: string;
  task?: {
    id: string;
    title: string;
    description?: string;
    status: TaskStatus;
  };
  defaultStatus?: TaskStatus;
}

export function TaskForm({ isOpen, onClose, boardId, task, defaultStatus = 'todo' }: TaskFormProps) {
  const { createTask, updateTask, loading } = useApp();
  const [formData, setFormData] = useState({
    title: task?.title || '',
    description: task?.description || '',
    status: task?.status || defaultStatus,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const isEditing = !!task;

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
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    try {
      if (isEditing && task) {
        await updateTask(task.id, formData);
      } else {
        await createTask(boardId, formData);
      }
      
      onClose();
      setFormData({ title: '', description: '', status: defaultStatus });
      setErrors({});
    } catch (error) {
      // Error is handled by the context
      console.error('Failed to save task:', error);
    }
  };

  const handleClose = () => {
    onClose();
    setFormData({ title: '', description: '', status: defaultStatus });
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
          onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          placeholder="Enter task title..."
          error={errors.title}
          required
        />
        
        <Textarea
          label="Description (Optional)"
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          placeholder="Enter task description..."
          rows={3}
          error={errors.description}
        />

        <div className="space-y-1">
          <label className="block text-sm font-medium text-gray-300">
            Status
          </label>
          <select
            value={formData.status}
            onChange={(e) => setFormData({ ...formData, status: e.target.value as TaskStatus })}
            className="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent hover:border-gray-500 transition-colors"
          >
            <option value="todo">Todo</option>
            <option value="doing">Doing</option>
            <option value="done">Done</option>
          </select>
        </div>
        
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
