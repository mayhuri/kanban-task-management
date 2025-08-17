'use client';

import React, { createContext, useContext, useReducer, useCallback } from 'react';
import { Board, Task, TaskStatus, Column } from '@/lib/db/schema';
import { analytics } from '@/lib/analytics';

interface AppState {
  boards: Board[];
  currentBoardId: string | null;
  columns: Column[];
  tasks: Task[];
  loading: boolean;
  error: string | null;
}

type AppAction =
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'SET_BOARDS'; payload: Board[] }
  | { type: 'ADD_BOARD'; payload: Board }
  | { type: 'UPDATE_BOARD'; payload: Board }
  | { type: 'DELETE_BOARD'; payload: string }
  | { type: 'SET_CURRENT_BOARD'; payload: string | null }
  | { type: 'SET_COLUMNS'; payload: Column[] }
  | { type: 'ADD_COLUMN'; payload: Column }
  | { type: 'UPDATE_COLUMN'; payload: Column }
  | { type: 'DELETE_COLUMN'; payload: string }
  | { type: 'SET_TASKS'; payload: Task[] }
  | { type: 'ADD_TASK'; payload: Task }
  | { type: 'UPDATE_TASK'; payload: Task }
  | { type: 'DELETE_TASK'; payload: string };

const initialState: AppState = {
  boards: [],
  currentBoardId: null,
  columns: [],
  tasks: [],
  loading: false,
  error: null,
};

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    case 'SET_BOARDS':
      return { ...state, boards: action.payload };
    case 'ADD_BOARD':
      return { ...state, boards: [...state.boards, action.payload] };
    case 'UPDATE_BOARD':
      return {
        ...state,
        boards: state.boards.map(board =>
          board.id === action.payload.id ? action.payload : board
        ),
      };
    case 'DELETE_BOARD':
      return {
        ...state,
        boards: state.boards.filter(board => board.id !== action.payload),
        currentBoardId: state.currentBoardId === action.payload ? null : state.currentBoardId,
        columns: state.currentBoardId === action.payload ? [] : state.columns,
        tasks: state.currentBoardId === action.payload ? [] : state.tasks,
      };
    case 'SET_CURRENT_BOARD':
      return { ...state, currentBoardId: action.payload, columns: [], tasks: [] };
    case 'SET_COLUMNS':
      return { ...state, columns: action.payload };
    case 'ADD_COLUMN':
      return { ...state, columns: [...state.columns, action.payload] };
    case 'UPDATE_COLUMN':
      return {
        ...state,
        columns: state.columns.map(column =>
          column.id === action.payload.id ? action.payload : column
        ),
      };
    case 'DELETE_COLUMN':
      return {
        ...state,
        columns: state.columns.filter(column => column.id !== action.payload),
        tasks: state.tasks.filter(task => task.columnId !== action.payload),
      };
    case 'SET_TASKS':
      return { ...state, tasks: action.payload };
    case 'ADD_TASK':
      return { ...state, tasks: [...state.tasks, action.payload] };
    case 'UPDATE_TASK':
      return {
        ...state,
        tasks: state.tasks.map(task =>
          task.id === action.payload.id ? action.payload : task
        ),
      };
    case 'DELETE_TASK':
      return {
        ...state,
        tasks: state.tasks.filter(task => task.id !== action.payload),
      };
    default:
      return state;
  }
}

interface AppContextValue extends AppState {
  // Board actions
  fetchBoards: () => Promise<void>;
  createBoard: (data: { name: string; description?: string }) => Promise<void>;
  updateBoard: (id: string, data: { name?: string; description?: string }) => Promise<void>;
  deleteBoard: (id: string) => Promise<void>;
  setCurrentBoard: (id: string | null) => void;
  
  // Column actions
  fetchColumns: (boardId: string) => Promise<void>;
  createColumn: (boardId: string, data: { name: string; color?: string }) => Promise<void>;
  updateColumn: (id: string, data: { name?: string; color?: string; position?: number }) => Promise<void>;
  deleteColumn: (id: string) => Promise<void>;
  
  // Task actions
  fetchTasks: (boardId: string) => Promise<void>;
  createTask: (boardId: string, data: { title: string; description?: string; columnId?: string }) => Promise<void>;
  updateTask: (id: string, data: { title?: string; description?: string; columnId?: string }) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  
  // Computed values
  currentBoard: Board | null;
  tasksByColumn: Record<string, Task[]>;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // API call helper
  const apiCall = async (url: string, options: RequestInit = {}) => {
    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Something went wrong');
    }

    return data.data;
  };

  // Board actions
  const fetchBoards = useCallback(async () => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'SET_ERROR', payload: null });
      const boards = await apiCall('/api/boards');
      dispatch({ type: 'SET_BOARDS', payload: boards });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error instanceof Error ? error.message : 'Failed to fetch boards' });
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, []);

  const createBoard = useCallback(async (data: { name: string; description?: string }) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'SET_ERROR', payload: null });
      const board = await apiCall('/api/boards', {
        method: 'POST',
        body: JSON.stringify(data),
      });
      dispatch({ type: 'ADD_BOARD', payload: board });
      
      // Track board creation
      analytics.trackBoardCreated(board.id, board.name);
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error instanceof Error ? error.message : 'Failed to create board' });
      analytics.trackError('Failed to create board', { 
        error: error instanceof Error ? error.message : 'Unknown error',
        boardName: data.name 
      });
      throw error;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, []);

  const updateBoard = useCallback(async (id: string, data: { name?: string; description?: string }) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'SET_ERROR', payload: null });
      const board = await apiCall(`/api/boards/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      });
      dispatch({ type: 'UPDATE_BOARD', payload: board });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error instanceof Error ? error.message : 'Failed to update board' });
      throw error;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, []);

  const deleteBoard = useCallback(async (id: string) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'SET_ERROR', payload: null });
      await apiCall(`/api/boards/${id}`, {
        method: 'DELETE',
      });
      dispatch({ type: 'DELETE_BOARD', payload: id });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error instanceof Error ? error.message : 'Failed to delete board' });
      throw error;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, []);

  const setCurrentBoard = useCallback((id: string | null) => {
    dispatch({ type: 'SET_CURRENT_BOARD', payload: id });
    
    // Track board view - we'll get board info from the latest state in the dispatch
    if (id) {
      analytics.trackBoardViewed(id, 'Board'); // Generic name for now
    }
  }, []);

  // Column actions
  const fetchColumns = useCallback(async (boardId: string) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'SET_ERROR', payload: null });
      const columns = await apiCall(`/api/boards/${boardId}/columns`);
      dispatch({ type: 'SET_COLUMNS', payload: columns });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error instanceof Error ? error.message : 'Failed to fetch columns' });
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, []);

  const createColumn = useCallback(async (boardId: string, data: { name: string; color?: string }) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'SET_ERROR', payload: null });
      const column = await apiCall(`/api/boards/${boardId}/columns`, {
        method: 'POST',
        body: JSON.stringify(data),
      });
      dispatch({ type: 'ADD_COLUMN', payload: column });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error instanceof Error ? error.message : 'Failed to create column' });
      throw error;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, []);

  const updateColumn = useCallback(async (id: string, data: { name?: string; color?: string; position?: number }) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'SET_ERROR', payload: null });
      const column = await apiCall(`/api/columns/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      });
      dispatch({ type: 'UPDATE_COLUMN', payload: column });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error instanceof Error ? error.message : 'Failed to update column' });
      throw error;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, []);

  const deleteColumn = useCallback(async (id: string) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'SET_ERROR', payload: null });
      await apiCall(`/api/columns/${id}`, {
        method: 'DELETE',
      });
      dispatch({ type: 'DELETE_COLUMN', payload: id });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error instanceof Error ? error.message : 'Failed to delete column' });
      throw error;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, []);

  // Task actions
  const fetchTasks = useCallback(async (boardId: string) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'SET_ERROR', payload: null });
      const tasks = await apiCall(`/api/boards/${boardId}/tasks`);
      dispatch({ type: 'SET_TASKS', payload: tasks });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error instanceof Error ? error.message : 'Failed to fetch tasks' });
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, []);

  const createTask = useCallback(async (boardId: string, data: { title: string; description?: string; columnId?: string }) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'SET_ERROR', payload: null });
      const task = await apiCall(`/api/boards/${boardId}/tasks`, {
        method: 'POST',
        body: JSON.stringify(data),
      });
      dispatch({ type: 'ADD_TASK', payload: task });
      
      // Track task creation
      analytics.trackTaskCreated(task.id, task.title, task.columnId || 'default', boardId);
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error instanceof Error ? error.message : 'Failed to create task' });
      analytics.trackError('Failed to create task', {
        error: error instanceof Error ? error.message : 'Unknown error',
        taskTitle: data.title,
        boardId
      });
      throw error;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, []);

  const updateTask = useCallback(async (id: string, data: { title?: string; description?: string; columnId?: string }) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'SET_ERROR', payload: null });
      
      // Get current task for move tracking
      const currentTask = state.tasks.find(t => t.id === id);
      
      const task = await apiCall(`/api/tasks/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      });
      dispatch({ type: 'UPDATE_TASK', payload: task });
      
      // Track task movement if column changed
      if (currentTask && data.columnId && data.columnId !== currentTask.columnId) {
        analytics.trackTaskMoved(id, currentTask.columnId, data.columnId, currentTask.boardId);
      }
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error instanceof Error ? error.message : 'Failed to update task' });
      analytics.trackError('Failed to update task', {
        error: error instanceof Error ? error.message : 'Unknown error',
        taskId: id,
        updateData: data
      });
      throw error;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, [state.tasks]);

  const deleteTask = useCallback(async (id: string) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'SET_ERROR', payload: null });
      
      // Get task details for tracking before deletion
      const taskToDelete = state.tasks.find(t => t.id === id);
      
      await apiCall(`/api/tasks/${id}`, {
        method: 'DELETE',
      });
      dispatch({ type: 'DELETE_TASK', payload: id });
      
      // Track task deletion
      if (taskToDelete) {
        analytics.trackTaskDeleted(id, taskToDelete.title, taskToDelete.columnId, taskToDelete.boardId);
      }
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error instanceof Error ? error.message : 'Failed to delete task' });
      analytics.trackError('Failed to delete task', {
        error: error instanceof Error ? error.message : 'Unknown error',
        taskId: id
      });
      throw error;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, [state.tasks]);

  // Computed values
  const currentBoard = state.boards.find(board => board.id === state.currentBoardId) || null;
  
  const tasksByColumn = state.columns.reduce((acc, column) => {
    acc[column.id] = state.tasks
      .filter(task => task.columnId === column.id)
      .sort((a, b) => a.position - b.position);
    return acc;
  }, {} as Record<string, Task[]>);

  const value: AppContextValue = {
    ...state,
    fetchBoards,
    createBoard,
    updateBoard,
    deleteBoard,
    setCurrentBoard,
    fetchColumns,
    createColumn,
    updateColumn,
    deleteColumn,
    fetchTasks,
    createTask,
    updateTask,
    deleteTask,
    currentBoard,
    tasksByColumn,
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
