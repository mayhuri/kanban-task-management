'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { BoardCard } from './BoardCard';
import { BoardForm } from './BoardForm';
import { Button } from '@/components/ui/Button';
import { LoadingState } from '@/components/ui/Loading';

export function Sidebar() {
  const router = useRouter();
  const pathname = usePathname();
  const { 
    boards, 
    currentBoardId, 
    loading, 
    error,
    fetchBoards, 
    setCurrentBoard, 
    deleteBoard 
  } = useApp();
  
  const [showNewBoardForm, setShowNewBoardForm] = useState(false);
  const [showEditBoardForm, setShowEditBoardForm] = useState(false);
  const [editingBoard, setEditingBoard] = useState<{ id: string; name: string; description?: string } | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null);
  const hasFetchedBoards = useRef(false);

  useEffect(() => {
    // Only fetch boards once on component mount
    if (!hasFetchedBoards.current) {
      fetchBoards();
      hasFetchedBoards.current = true;
    }
  }, [fetchBoards]);

  useEffect(() => {
    // Set current board based on URL - separate effect to avoid fetching boards repeatedly
    if (pathname.startsWith('/boards/')) {
      const boardId = pathname.split('/boards/')[1];
      if (boardId && boardId !== currentBoardId) {
        setCurrentBoard(boardId);
      }
    }
  }, [pathname, currentBoardId, setCurrentBoard]);

  const handleEditBoard = (board: { id: string; name: string; description?: string }) => {
    setEditingBoard(board);
    setShowEditBoardForm(true);
  };

  const handleDeleteBoard = async (boardId: string) => {
    try {
      await deleteBoard(boardId);
      setShowDeleteConfirm(null);
    } catch (error) {
      console.error('Failed to delete board:', error);
    }
  };

  const handleBoardSelect = (boardId: string) => {
    setCurrentBoard(boardId);
    router.push(`/boards/${boardId}`);
  };

  return (
    <>
      <div className="w-80 bg-[#2B2C37] border-r border-[#3E3F4E] flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-[#3E3F4E]">
          <h2 className="text-xs font-bold text-[#828FA3] uppercase tracking-[0.24em] mb-4">
            ALL BOARDS ({boards.length})
          </h2>
          <Button
            onClick={() => setShowNewBoardForm(true)}
            className="w-full"
            variant="primary"
          >
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Create New Board
          </Button>
        </div>

        {/* Boards List */}
        <div className="flex-1 overflow-y-auto">
          <div className="p-4">
            
            
            {loading && boards.length === 0 ? (
              <LoadingState message="Loading boards..." />
            ) : error ? (
              <div className="text-red-400 text-sm p-4 text-center">
                {error}
              </div>
            ) : boards.length === 0 ? (
              <div className="text-gray-500 text-sm text-center py-8">
                <svg className="w-12 h-12 mx-auto mb-3 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
                <p>No boards yet</p>
                <p className="text-xs mt-1">Create your first board to get started</p>
              </div>
            ) : (
              <div className="space-y-2">
                {boards.map((board) => (
                  <BoardCard
                    key={board.id}
                    board={board}
                    isActive={board.id === currentBoardId}
                    onSelect={() => handleBoardSelect(board.id)}
                    onEdit={() => handleEditBoard({
                      id: board.id,
                      name: board.name,
                      description: board.description || undefined,
                    })}
                    onDelete={() => setShowDeleteConfirm(board.id)}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modals */}
      <BoardForm
        isOpen={showNewBoardForm}
        onClose={() => setShowNewBoardForm(false)}
      />
      
      <BoardForm
        isOpen={showEditBoardForm}
        onClose={() => {
          setShowEditBoardForm(false);
          setEditingBoard(null);
        }}
        board={editingBoard || undefined}
      />

      {/* Delete Confirmation */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/50" onClick={() => setShowDeleteConfirm(null)} />
          <div className="relative bg-gray-800 rounded-lg p-6 max-w-sm w-full border border-gray-600">
            <h3 className="text-lg font-medium text-white mb-2">Delete Board</h3>
            <p className="text-gray-300 mb-4">
              Are you sure you want to delete this board? This action cannot be undone and will also delete all tasks in this board.
            </p>
            <div className="flex justify-end space-x-3">
              <Button
                variant="ghost"
                onClick={() => setShowDeleteConfirm(null)}
              >
                Cancel
              </Button>
              <Button
                variant="danger"
                onClick={() => handleDeleteBoard(showDeleteConfirm)}
              >
                Delete
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
