'use client';

import Link from 'next/link';
import { useApp } from '@/context/AppContext';
import { useState } from 'react';
import { TaskForm } from '../tasks/TaskForm';

export function Navbar() {
  const { currentBoard, columns } = useApp();
  const [showTaskForm, setShowTaskForm] = useState(false);

  const handleAddTask = () => {
    setShowTaskForm(true);
  };

  return (
    <>
      <nav className="bg-[#2B2C37] border-b border-[#3E3F4E] px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Left side - Logo and Board name */}
          <div className="flex items-center space-x-8">
            <Link href="/boards" className="flex items-center space-x-3 hover:opacity-80 transition-opacity">
              <div className="flex items-center space-x-2">
                <div className="w-6 h-6 bg-[#635FC7] rounded flex items-center justify-center">
                  <svg className="w-4 h-4 text-white" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M4 4h6v6H4V4zm10 0h6v6h-6V4zM4 14h6v6H4v-6zm10 0h6v6h-6v-6z"/>
                  </svg>
                </div>
                <span className="text-xl font-bold text-white">kanban</span>
              </div>
            </Link>
            
            {currentBoard && (
              <>
                <div className="w-px h-8 bg-[#3E3F4E]" />
                <h1 className="text-xl font-bold text-white">{currentBoard.name}</h1>
              </>
            )}
          </div>

          {/* Right side - Add Task button */}
          {currentBoard && columns.length > 0 && (
            <button
              onClick={handleAddTask}
              className="bg-[#635FC7] hover:bg-[#A8A4FF] text-white px-4 py-2 rounded-full text-sm font-medium transition-colors flex items-center"
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Add New Task
            </button>
          )}
        </div>
      </nav>

      {/* Task Form Modal */}
      {currentBoard && (
        <TaskForm
          isOpen={showTaskForm}
          onClose={() => setShowTaskForm(false)}
          boardId={currentBoard.id}
        />
      )}
    </>
  );
}