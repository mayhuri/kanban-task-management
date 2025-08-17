'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function Home() {
  const router = useRouter();
  
  useEffect(() => {
    router.replace('/boards');
  }, [router]);

  return (
    <div className="h-screen flex items-center justify-center bg-[#20212C]">
      <div className="text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600 mx-auto"></div>
        <p className="text-gray-500 mt-4">Redirecting to boards...</p>
      </div>
    </div>
  );
}
