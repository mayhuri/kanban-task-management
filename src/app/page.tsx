import { Sidebar } from '@/components/boards/Sidebar';
import { BoardView } from '@/components/tasks/BoardView';

export default function Home() {
  return (
    <main className="flex h-screen">
      <Sidebar />
      <BoardView />
    </main>
  );
}
