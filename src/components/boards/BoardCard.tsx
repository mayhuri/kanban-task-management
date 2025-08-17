'use client';

import { useState } from 'react';
import { Board } from '@/lib/db/schema';
import { useAnalytics } from '@/lib/analytics';

interface BoardCardProps {
  board: Board;
  isActive: boolean;
  onSelect: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export function BoardCard({ board, isActive, onSelect, onEdit, onDelete }: BoardCardProps) {
  const [showActions, setShowActions] = useState(false);
  const analytics = useAnalytics();

  const handleSelect = () => {
    analytics.trackClick('board_card', {
      boardId: board.id,
      boardName: board.name,
    });
    onSelect();
  };

  const handleEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    analytics.trackClick('board_edit_button', {
      boardId: board.id,
      boardName: board.name,
    });
    onEdit();
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    analytics.trackClick('board_delete_button', {
      boardId: board.id,
      boardName: board.name,
    });
    onDelete();
  };

  return (
    <div 
      className={`
        group relative py-3 px-6 rounded-lg cursor-pointer transition-all flex items-center
        ${isActive 
          ? 'bg-[#635FC7] text-white' 
          : 'text-[#828FA3] hover:bg-[#635FC7] hover:text-white'
        }
      `}
      onClick={handleSelect}
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => setShowActions(false)}
    >
      <svg className="w-4 h-4 mr-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
      </svg>
      <div className="flex items-center justify-between w-full">
        <div className="flex-1 min-w-0">
          <h3 className="font-medium text-[15px] truncate">{board.name}</h3>
        </div>
        
        {showActions && !isActive && (
          <div className="flex space-x-1 transition-opacity">
            <button
              onClick={handleEdit}
              className="p-1 rounded text-gray-400 hover:text-white hover:bg-gray-700/50"
              title="Edit board"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            </button>
            <button
              onClick={handleDelete}
              className="p-1 rounded text-gray-400 hover:text-red-400 hover:bg-gray-700/50"
              title="Delete board"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
