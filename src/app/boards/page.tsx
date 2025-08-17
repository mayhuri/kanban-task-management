import { Sidebar } from '@/components/boards/Sidebar';

export default function BoardsPage() {
  return (
    <div className="flex flex-1">
      <Sidebar />
      <div className="flex-1 flex items-center justify-center bg-[#20212C]">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto mb-4 text-gray-600">
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
          </div>
          <h2 className="text-xl font-medium text-gray-300 mb-2">Select a Board</h2>
          <p className="text-gray-500">Choose a board from the sidebar to view its tasks</p>
        </div>
      </div>
    </div>
  );
}
