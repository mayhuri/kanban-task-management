'use client';

import { Task, TaskStatus } from '@/lib/db/schema';
import { TaskCard } from './TaskCard';

interface TaskColumnProps {
  title: string;
  status: TaskStatus;
  tasks: Task[];
  onAddTask: () => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (taskId: string) => void;
}

const statusColors = {
  todo: 'bg-blue-600',
  doing: 'bg-purple-600', 
  done: 'bg-green-600',
};

const statusLabels = {
  todo: 'TODO',
  doing: 'DOING',
  done: 'DONE',
};

export function TaskColumn({ status, tasks, onAddTask, onEditTask, onDeleteTask }: Omit<TaskColumnProps, 'title'>) {
  return (
    <div className="flex flex-col h-full min-w-[280px]">
      {/* Column Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className={`w-3 h-3 rounded-full ${statusColors[status]}`} />
          <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">
            {statusLabels[status]} ({tasks.length})
          </h2>
        </div>
      </div>

      {/* Tasks List */}
      <div className="flex-1 space-y-3 pb-4">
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
          className="w-full p-4 border-2 border-dashed border-gray-600 rounded-lg text-gray-400 hover:border-gray-500 hover:text-gray-300 transition-colors text-sm"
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
