'use client';

import { Task, Column } from '@/lib/db/schema';
import { TaskCard } from './TaskCard';

interface TaskColumnProps {
  column: Column;
  tasks: Task[];
  onAddTask: () => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (taskId: string) => void;
}

export function TaskColumn({ column, tasks, onAddTask, onEditTask, onDeleteTask }: TaskColumnProps) {
  return (
    <div className="flex flex-col h-full min-w-[280px]">
      {/* Column Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div 
            className="w-4 h-4 rounded-full"
            style={{ backgroundColor: column.color }}
          />
          <h2 className="text-xs font-bold text-[#828FA3] uppercase tracking-[0.24em]">
            {column.name} ({tasks.length})
          </h2>
        </div>
      </div>

      {/* Tasks List */}
      <div className="flex-1 space-y-5 pb-4">
        {tasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            onEdit={() => onEditTask(task)}
            onDelete={() => onDeleteTask(task.id)}
          />
        ))}

        {/* Add Task Button */}
        <button
          onClick={onAddTask}
          className="w-full p-4 rounded-lg text-gray-500 hover:text-gray-300 transition-colors text-sm font-medium bg-[#2B2C37] border border-[#3E3F4E] hover:border-[#635FC7] hover:bg-[#2B2C37]"
        >
          <div className="flex items-center justify-center space-x-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            <span>Add New Task</span>
          </div>
        </button>
      </div>
    </div>
  );
}
