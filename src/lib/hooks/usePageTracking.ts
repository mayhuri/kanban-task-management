'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { analytics } from '@/lib/analytics';
import React from 'react';

export function usePageTracking() {
  const pathname = usePathname();

  useEffect(() => {
    // Track page view when pathname changes
    if (pathname) {
      analytics.trackPageView(pathname, {
        timestamp: new Date().toISOString(),
      });
    }
  }, [pathname]);
}

// Higher-order component for automatic page tracking
export function withPageTracking<P extends object>(
  Component: React.ComponentType<P>
): React.ComponentType<P> {
  return function TrackedComponent(props: P) {
    usePageTracking();
    return React.createElement(Component, props);
  };
}

export default usePageTracking;
