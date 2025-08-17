'use client';

import { useState, useEffect } from 'react';
import { useApp } from '@/context/AppContext';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Modal } from '@/components/ui/Modal';

interface BoardFormProps {
  isOpen: boolean;
  onClose: () => void;
  board?: {
    id: string;
    name: string;
    description?: string;
  };
}

export function BoardForm({ isOpen, onClose, board }: BoardFormProps) {
  const { createBoard, updateBoard, loading } = useApp();
  const [formData, setFormData] = useState({
    name: board?.name || '',
    description: board?.description || '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const isEditing = !!board;

  // Update form data when board prop changes
  useEffect(() => {
    setFormData({
      name: board?.name || '',
      description: board?.description || '',
    });
    setErrors({});
  }, [board]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.name.trim()) {
      newErrors.name = 'Board name is required';
    } else if (formData.name.length > 100) {
      newErrors.name = 'Board name must be less than 100 characters';
    }
    
    if (formData.description.length > 500) {
      newErrors.description = 'Description must be less than 500 characters';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      // Force trigger validation errors to be visible
      const newErrors: Record<string, string> = {};
      
      if (!formData.name.trim()) {
        newErrors.name = 'Board name is required';
      } else if (formData.name.length > 100) {
        newErrors.name = 'Board name must be less than 100 characters';
      }
      
      if (formData.description.length > 500) {
        newErrors.description = 'Description must be less than 500 characters';
      }
      
      setErrors(newErrors);
      return;
    }

    try {
      if (isEditing && board) {
        await updateBoard(board.id, formData);
      } else {
        await createBoard(formData);
      }
      
      onClose();
      setFormData({ name: '', description: '' });
      setErrors({});
    } catch (error) {
      // Error is handled by the context
      console.error('Failed to save board:', error);
    }
  };

  const handleClose = () => {
    onClose();
    setFormData({ name: '', description: '' });
    setErrors({});
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={isEditing ? 'Edit Board' : 'Create New Board'}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Board Name"
          value={formData.name}
          onChange={(e) => {
            setFormData({ ...formData, name: e.target.value });
            // Clear error when user starts typing
            if (errors.name) {
              setErrors({ ...errors, name: '' });
            }
          }}
          onBlur={() => {
            // Validate on blur
            if (!formData.name.trim()) {
              setErrors({ ...errors, name: 'Board name is required' });
            } else if (formData.name.length > 100) {
              setErrors({ ...errors, name: 'Board name must be less than 100 characters' });
            }
          }}
          placeholder="Enter board name..."
          error={errors.name}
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
            if (formData.description.length > 500) {
              setErrors({ ...errors, description: 'Description must be less than 500 characters' });
            }
          }}
          placeholder="Enter board description..."
          rows={3}
          error={errors.description}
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
            {loading ? 'Saving...' : (isEditing ? 'Update Board' : 'Create Board')}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
