'use client';

import React, { createContext, useContext, useReducer, useCallback } from 'react';
import { Board, Task, TaskStatus } from '@/lib/db/schema';

interface AppState {
  boards: Board[];
  currentBoardId: string | null;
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
  | { type: 'SET_TASKS'; payload: Task[] }
  | { type: 'ADD_TASK'; payload: Task }
  | { type: 'UPDATE_TASK'; payload: Task }
  | { type: 'DELETE_TASK'; payload: string };

const initialState: AppState = {
  boards: [],
  currentBoardId: null,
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
        tasks: state.currentBoardId === action.payload ? [] : state.tasks,
      };
    case 'SET_CURRENT_BOARD':
      return { ...state, currentBoardId: action.payload, tasks: [] };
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
  
  // Task actions
  fetchTasks: (boardId: string) => Promise<void>;
  createTask: (boardId: string, data: { title: string; description?: string; status?: TaskStatus }) => Promise<void>;
  updateTask: (id: string, data: { title?: string; description?: string; status?: TaskStatus }) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  
  // Computed values
  currentBoard: Board | null;
  tasksByStatus: {
    todo: Task[];
    doing: Task[];
    done: Task[];
  };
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
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error instanceof Error ? error.message : 'Failed to create board' });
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

  const createTask = useCallback(async (boardId: string, data: { title: string; description?: string; status?: TaskStatus }) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'SET_ERROR', payload: null });
      const task = await apiCall(`/api/boards/${boardId}/tasks`, {
        method: 'POST',
        body: JSON.stringify(data),
      });
      dispatch({ type: 'ADD_TASK', payload: task });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error instanceof Error ? error.message : 'Failed to create task' });
      throw error;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, []);

  const updateTask = useCallback(async (id: string, data: { title?: string; description?: string; status?: TaskStatus }) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'SET_ERROR', payload: null });
      const task = await apiCall(`/api/tasks/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      });
      dispatch({ type: 'UPDATE_TASK', payload: task });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error instanceof Error ? error.message : 'Failed to update task' });
      throw error;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, []);

  const deleteTask = useCallback(async (id: string) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'SET_ERROR', payload: null });
      await apiCall(`/api/tasks/${id}`, {
        method: 'DELETE',
      });
      dispatch({ type: 'DELETE_TASK', payload: id });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error instanceof Error ? error.message : 'Failed to delete task' });
      throw error;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, []);

  // Computed values
  const currentBoard = state.boards.find(board => board.id === state.currentBoardId) || null;
  
  const tasksByStatus = {
    todo: state.tasks.filter(task => task.status === 'todo').sort((a, b) => a.position - b.position),
    doing: state.tasks.filter(task => task.status === 'doing').sort((a, b) => a.position - b.position),
    done: state.tasks.filter(task => task.status === 'done').sort((a, b) => a.position - b.position),
  };

  const value: AppContextValue = {
    ...state,
    fetchBoards,
    createBoard,
    updateBoard,
    deleteBoard,
    setCurrentBoard,
    fetchTasks,
    createTask,
    updateTask,
    deleteTask,
    currentBoard,
    tasksByStatus,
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
