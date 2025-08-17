'use client';

import { useParams } from 'next/navigation';
import { useEffect } from 'react';
import { useApp } from '@/context/AppContext';
import { Sidebar } from '@/components/boards/Sidebar';
import { BoardView } from '@/components/tasks/BoardView';

export default function BoardPage() {
  const params = useParams();
  const boardId = params.id as string;
  const { setCurrentBoard } = useApp();

  useEffect(() => {
    if (boardId) {
      setCurrentBoard(boardId);
    }
  }, [boardId, setCurrentBoard]);

  return (
    <div className="flex flex-1">
      <Sidebar />
      <BoardView />
    </div>
  );
}
