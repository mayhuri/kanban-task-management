'use client';

import { useState, useEffect } from 'react';
import { useApp } from '@/context/AppContext';
import { Task, TaskStatus } from '@/lib/db/schema';
import { TaskColumn } from './TaskColumn';
import { TaskForm } from './TaskForm';
import { LoadingState } from '@/components/ui/Loading';

export function BoardView() {
  const { 
    currentBoard, 
    tasksByStatus, 
    loading, 
    error,
    fetchTasks, 
    deleteTask 
  } = useApp();
  
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [showEditTaskForm, setShowEditTaskForm] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [newTaskStatus, setNewTaskStatus] = useState<TaskStatus>('todo');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null);

  useEffect(() => {
    if (currentBoard) {
      fetchTasks(currentBoard.id);
    }
  }, [currentBoard, fetchTasks]);

  const handleAddTask = (status: TaskStatus) => {
    setNewTaskStatus(status);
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
      <div className="flex-1 flex items-center justify-center bg-gray-900">
        <div className="text-center">
          <div className="w-16 h-16 bg-gray-800 rounded-lg flex items-center justify-center mb-4 mx-auto">
            <svg className="w-8 h-8 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
          </div>
          <h2 className="text-xl font-semibold text-white mb-2">Select a board</h2>
          <p className="text-gray-400">Choose a board from the sidebar to view its tasks</p>
        </div>
      </div>
    );
  }

  if (loading && Object.values(tasksByStatus).every(tasks => tasks.length === 0)) {
    return (
      <div className="flex-1 bg-gray-900">
        <LoadingState message="Loading tasks..." />
      </div>
    );
  }

  return (
    <>
      <div className="flex-1 bg-gray-900 flex flex-col">
        {/* Board Header */}
        <div className="p-6 border-b border-gray-700">
          <h1 className="text-2xl font-bold text-white mb-2">{currentBoard.name}</h1>
          {currentBoard.description && (
            <p className="text-gray-400">{currentBoard.description}</p>
          )}
        </div>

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
            <TaskColumn
              status="todo"
              tasks={tasksByStatus.todo}
              onAddTask={() => handleAddTask('todo')}
              onEditTask={handleEditTask}
              onDeleteTask={(taskId) => setShowDeleteConfirm(taskId)}
            />
            
            <TaskColumn
              status="doing"
              tasks={tasksByStatus.doing}
              onAddTask={() => handleAddTask('doing')}
              onEditTask={handleEditTask}
              onDeleteTask={(taskId) => setShowDeleteConfirm(taskId)}
            />
            
            <TaskColumn
              status="done"
              tasks={tasksByStatus.done}
              onAddTask={() => handleAddTask('done')}
              onEditTask={handleEditTask}
              onDeleteTask={(taskId) => setShowDeleteConfirm(taskId)}
            />
          </div>
        </div>
      </div>

      {/* Modals */}
      <TaskForm
        isOpen={showTaskForm}
        onClose={() => setShowTaskForm(false)}
        boardId={currentBoard.id}
        defaultStatus={newTaskStatus}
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
          status: editingTask.status,
        } : undefined}
      />

      {/* Delete Confirmation */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/50" onClick={() => setShowDeleteConfirm(null)} />
          <div className="relative bg-gray-800 rounded-lg p-6 max-w-sm w-full border border-gray-600">
            <h3 className="text-lg font-medium text-white mb-2">Delete Task</h3>
            <p className="text-gray-300 mb-4">
              Are you sure you want to delete this task? This action cannot be undone.
            </p>
            <div className="flex justify-end space-x-3">
              <button
                className="px-4 py-2 text-sm font-medium text-gray-300 hover:text-white transition-colors"
                onClick={() => setShowDeleteConfirm(null)}
              >
                Cancel
              </button>
              <button
                className="px-4 py-2 text-sm font-medium bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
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
