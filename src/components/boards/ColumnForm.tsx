'use client';

import { useState, useEffect } from 'react';
import { useApp } from '@/context/AppContext';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Column } from '@/lib/db/schema';

interface ColumnFormProps {
  isOpen: boolean;
  onClose: () => void;
  boardId: string;
  column?: {
    id: string;
    name: string;
    color: string;
  };
}

const predefinedColors = [
  '#3b82f6', // Blue
  '#8b5cf6', // Purple
  '#10b981', // Green
  '#f59e0b', // Amber
  '#ef4444', // Red
  '#06b6d4', // Cyan
  '#84cc16', // Lime
  '#f97316', // Orange
];

export function ColumnForm({ isOpen, onClose, boardId, column }: ColumnFormProps) {
  const { createColumn, updateColumn } = useApp();
  const [formData, setFormData] = useState({
    name: '',
    color: '#6b7280',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (column) {
      setFormData({
        name: column.name,
        color: column.color,
      });
    } else {
      setFormData({
        name: '',
        color: '#6b7280',
      });
    }
    setError(null);
  }, [column, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name.trim()) {
      setError('Column name is required');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      if (column) {
        await updateColumn(column.id, formData);
      } else {
        await createColumn(boardId, formData);
      }
      
      onClose();
    } catch (error) {
      setError(error instanceof Error ? error.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    if (!loading) {
      onClose();
    }
  };

  return (
    <Modal 
      isOpen={isOpen} 
      onClose={handleClose}
      title={column ? 'Edit Column' : 'Create New Column'}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Column Name
          </label>
          <Input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="Enter column name"
            required
            disabled={loading}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Color
          </label>
          <div className="flex flex-wrap gap-2 mb-3">
            {predefinedColors.map((color) => (
              <button
                key={color}
                type="button"
                className={`w-8 h-8 rounded-full border-2 transition-all ${
                  formData.color === color 
                    ? 'border-white scale-110' 
                    : 'border-gray-600 hover:border-gray-400'
                }`}
                style={{ backgroundColor: color }}
                onClick={() => setFormData({ ...formData, color })}
                disabled={loading}
              />
            ))}
          </div>
          <Input
            type="color"
            value={formData.color}
            onChange={(e) => setFormData({ ...formData, color: e.target.value })}
            disabled={loading}
            className="w-full h-10"
          />
        </div>

        {error && (
          <div className="p-3 bg-red-900/20 border border-red-500/20 rounded text-red-300 text-sm">
            {error}
          </div>
        )}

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
            variant="primary"
            disabled={loading || !formData.name.trim()}
          >
            {loading ? 'Saving...' : column ? 'Update Column' : 'Create Column'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
