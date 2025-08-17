'use client';

import { useState, useEffect, useRef } from 'react';
import { useApp } from '@/context/AppContext';
import { Task } from '@/lib/db/schema';
import { TaskColumn } from './TaskColumn';
import { TaskForm } from './TaskForm';
import { ColumnForm } from '../boards/ColumnForm';
import { LoadingState } from '@/components/ui/Loading';

export function BoardView() {
  const { 
    currentBoard, 
    columns,
    tasksByColumn, 
    loading, 
    error,
    fetchColumns,
    fetchTasks, 
    deleteTask 
  } = useApp();
  
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [showEditTaskForm, setShowEditTaskForm] = useState(false);
  const [showColumnForm, setShowColumnForm] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [newTaskColumnId, setNewTaskColumnId] = useState<string>('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null);
  const lastFetchedBoardId = useRef<string | null>(null);

  useEffect(() => {
    if (currentBoard && currentBoard.id !== lastFetchedBoardId.current) {
      fetchColumns(currentBoard.id);
      fetchTasks(currentBoard.id);
      lastFetchedBoardId.current = currentBoard.id;
    }
  }, [currentBoard, fetchColumns, fetchTasks]);

  const handleAddTask = (columnId: string) => {
    setNewTaskColumnId(columnId);
    setShowTaskForm(true);
  };

  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    setShowEditTaskForm(true);
  };

  const handleDeleteTask = async (taskId: string) => {
    try {
      await deleteTask(taskId);
      setShowDeleteConfirm(null);
    } catch (error) {
      console.error('Failed to delete task:', error);
    }
  };

  if (!currentBoard) {
    return (
      <div className="flex-1 bg-[#20212C] flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-medium text-gray-300 mb-2">Select a Board</h2>
          <p className="text-gray-500">Choose a board from the sidebar to view its tasks</p>
        </div>
      </div>
    );
  }

  if (loading && columns.length === 0) {
    return (
      <div className="flex-1 bg-gray-900">
        <LoadingState message="Loading board..." />
      </div>
    );
  }

  return (
    <>
      <div className="flex-1 bg-[#20212C] flex flex-col">
        {/* Error State */}
        {error && (
          <div className="p-4 bg-red-900/20 border-l-4 border-red-500 mx-6 my-4">
            <div className="flex">
              <svg className="w-5 h-5 text-red-400 mr-3 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <div>
                <p className="text-red-300 text-sm">{error}</p>
              </div>
            </div>
          </div>
        )}

        {/* Task Board */}
        <div className="flex-1 p-6 overflow-x-auto">
          <div className="flex space-x-6 h-full min-w-max">
            {columns.map((column) => (
              <TaskColumn
                key={column.id}
                column={column}
                tasks={tasksByColumn[column.id] || []}
                onAddTask={() => handleAddTask(column.id)}
                onEditTask={handleEditTask}
                onDeleteTask={(taskId) => setShowDeleteConfirm(taskId)}
              />
            ))}

            {/* New Column Button */}
            <div className="min-w-[280px] flex items-start pt-10">
              <button 
                onClick={() => setShowColumnForm(true)}
                className="w-full p-6 rounded-lg text-gray-400 hover:text-gray-300 transition-colors text-sm font-medium bg-[#2B2C37] border border-[#3E3F4E] hover:border-[#635FC7]"
              >
                <div className="flex items-center justify-center space-x-2">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                  <span>New Column</span>
                </div>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Modals */}
      <TaskForm
        isOpen={showTaskForm}
        onClose={() => setShowTaskForm(false)}
        boardId={currentBoard.id}
        columnId={newTaskColumnId}
      />
      
      <TaskForm
        isOpen={showEditTaskForm}
        onClose={() => {
          setShowEditTaskForm(false);
          setEditingTask(null);
        }}
        boardId={currentBoard.id}
        task={editingTask ? {
          id: editingTask.id,
          title: editingTask.title,
          description: editingTask.description || undefined,
          columnId: editingTask.columnId,
        } : undefined}
      />

      <ColumnForm
        isOpen={showColumnForm}
        onClose={() => setShowColumnForm(false)}
        boardId={currentBoard.id}
      />

      {/* Delete Confirmation */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/50" onClick={() => setShowDeleteConfirm(null)} />
          <div className="relative bg-[#2B2C37] rounded-lg p-6 max-w-sm w-full border border-[#3E3F4E]">
            <h3 className="text-lg font-medium text-white mb-2">Delete Task</h3>
            <p className="text-[#828FA3] mb-4">
              Are you sure you want to delete this task? This action cannot be undone.
            </p>
            <div className="flex justify-end space-x-3">
              <button
                className="px-4 py-2 text-sm font-medium text-[#828FA3] hover:text-white transition-colors"
                onClick={() => setShowDeleteConfirm(null)}
              >
                Cancel
              </button>
              <button
                className="px-4 py-2 text-sm font-medium bg-red-500 text-white rounded-md hover:bg-red-600 transition-colors"
                onClick={() => handleDeleteTask(showDeleteConfirm)}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
