'use client';

import { usePageTracking } from '@/lib/hooks/usePageTracking';

export function ClientLayout({ children }: { children: React.ReactNode }) {
  usePageTracking();
  return <>{children}</>;
}
