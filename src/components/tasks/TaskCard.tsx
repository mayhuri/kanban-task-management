'use client';

import { Task } from '@/lib/db/schema';

interface TaskCardProps {
  task: Task;
  onEdit: () => void;
  onDelete: () => void;
}

export function TaskCard({ task, onEdit, onDelete }: TaskCardProps) {
  // Count subtasks (we'll simulate this for demonstration - in a real app this would come from the database)
  const subtaskCount = task.description ? Math.floor(Math.random() * 4) + 1 : 0;
  const completedSubtasks = subtaskCount > 0 ? Math.floor(subtaskCount * 0.6) : 0;

  return (
    <div className="bg-[#2B2C37] rounded-lg p-4 cursor-pointer transition-all hover:bg-[#2B2C37] group border border-[#3E3F4E] hover:border-[#635FC7] shadow-sm relative">
      <div className="flex items-start justify-between mb-2">
        <h3 
          className="text-white font-medium text-[15px] leading-5 pr-2 flex-1"
          onClick={onEdit}
        >
          {task.title}
        </h3>
        
        <div className="flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex-shrink-0">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onEdit();
            }}
            className="p-1.5 rounded text-gray-400 hover:text-white hover:bg-[#3E3F4E] transition-colors"
            title="Edit task"
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
            className="p-1.5 rounded text-gray-400 hover:text-red-400 hover:bg-[#3E3F4E] transition-colors"
            title="Delete task"
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </div>

      {task.description && (
        <p className="text-[#828FA3] text-xs mb-3 line-clamp-2 leading-relaxed">
          {task.description}
        </p>
      )}

      {/* Subtask counter */}
      <div className="text-[#828FA3] text-xs font-bold">
        {completedSubtasks} of {subtaskCount} subtasks
      </div>
    </div>
  );
}