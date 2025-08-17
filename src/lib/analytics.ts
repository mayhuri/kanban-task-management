interface AnalyticsEvent {
  event: string;
  properties?: Record<string, unknown>;
  userId?: string;
  sessionId?: string;
}

class Analytics {
  private sessionId: string;
  private userId?: string;
  private isEnabled: boolean;

  constructor() {
    this.sessionId = this.generateSessionId();
    this.isEnabled = process.env.NODE_ENV === 'production' || 
                     process.env.NEXT_PUBLIC_ANALYTICS_ENABLED === 'true';
    
    // Initialize session tracking
    if (typeof window !== 'undefined') {
      this.initializeSession();
    }
  }

  private generateSessionId(): string {
    return Math.random().toString(36).substring(2) + Date.now().toString(36);
  }

  private initializeSession(): void {
    // Check for existing session in sessionStorage
    const existingSessionId = sessionStorage.getItem('analytics_session_id');
    if (existingSessionId) {
      this.sessionId = existingSessionId;
    } else {
      sessionStorage.setItem('analytics_session_id', this.sessionId);
    }

    // Track session start
    this.track('session_start', {
      timestamp: new Date().toISOString(),
      userAgent: navigator.userAgent,
      screen: {
        width: window.screen.width,
        height: window.screen.height,
      },
      viewport: {
        width: window.innerWidth,
        height: window.innerHeight,
      },
    });
  }

  setUserId(userId: string): void {
    this.userId = userId;
  }

  async track(event: string, properties?: Record<string, unknown>): Promise<void> {
    if (!this.isEnabled) {
      console.debug('Analytics tracking (disabled):', { event, properties });
      return;
    }

    const eventData: AnalyticsEvent = {
      event,
      properties: {
        ...properties,
        url: typeof window !== 'undefined' ? window.location.href : undefined,
        referrer: typeof document !== 'undefined' ? document.referrer : undefined,
      },
      userId: this.userId,
      sessionId: this.sessionId,
    };

    try {
      const response = await fetch('/api/analytics', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(eventData),
      });

      if (!response.ok) {
        console.error('Analytics tracking failed:', response.statusText);
      }
    } catch (error) {
      console.error('Analytics tracking error:', error);
    }
  }

  // Predefined tracking methods for common events
  trackPageView(page: string, properties?: Record<string, unknown>): void {
    this.track('page_view', {
      page,
      timestamp: new Date().toISOString(),
      ...properties,
    });
  }

  trackClick(element: string, properties?: Record<string, unknown>): void {
    this.track('click', {
      element,
      timestamp: new Date().toISOString(),
      ...properties,
    });
  }

  trackFormSubmit(form: string, properties?: Record<string, unknown>): void {
    this.track('form_submit', {
      form,
      timestamp: new Date().toISOString(),
      ...properties,
    });
  }

  // Kanban-specific tracking methods
  trackBoardCreated(boardId: string, boardName: string): void {
    this.track('board_created', {
      boardId,
      boardName,
      timestamp: new Date().toISOString(),
    });
  }

  trackBoardViewed(boardId: string, boardName: string): void {
    this.track('board_viewed', {
      boardId,
      boardName,
      timestamp: new Date().toISOString(),
    });
  }

  trackTaskCreated(taskId: string, taskTitle: string, columnId: string, boardId: string): void {
    this.track('task_created', {
      taskId,
      taskTitle,
      columnId,
      boardId,
      timestamp: new Date().toISOString(),
    });
  }

  trackTaskMoved(taskId: string, fromColumnId: string, toColumnId: string, boardId: string): void {
    this.track('task_moved', {
      taskId,
      fromColumnId,
      toColumnId,
      boardId,
      timestamp: new Date().toISOString(),
    });
  }

  trackTaskDeleted(taskId: string, taskTitle: string, columnId: string, boardId: string): void {
    this.track('task_deleted', {
      taskId,
      taskTitle,
      columnId,
      boardId,
      timestamp: new Date().toISOString(),
    });
  }

  trackSearchUsed(query: string, resultsCount: number): void {
    this.track('search_used', {
      query: query.length > 50 ? query.substring(0, 50) + '...' : query, // Truncate long queries
      queryLength: query.length,
      resultsCount,
      timestamp: new Date().toISOString(),
    });
  }

  trackError(error: string, context?: Record<string, unknown>): void {
    this.track('error_occurred', {
      error,
      context,
      timestamp: new Date().toISOString(),
    });
  }

  trackPerformance(metric: string, duration: number, context?: Record<string, unknown>): void {
    this.track('performance_metric', {
      metric,
      duration,
      context,
      timestamp: new Date().toISOString(),
    });
  }
}

// Create singleton instance
export const analytics = new Analytics();

// Hook for React components
export function useAnalytics() {
  return analytics;
}

// Performance measurement helper
export function measurePerformance<T>(
  operation: () => T | Promise<T>,
  name: string,
  context?: Record<string, unknown>
): Promise<T> | T {
  const start = performance.now();
  
  const handleResult = (result: T) => {
    const duration = performance.now() - start;
    analytics.trackPerformance(name, duration, context);
    return result;
  };

  const result = operation();
  
  if (result instanceof Promise) {
    return result.then(handleResult).catch(error => {
      const duration = performance.now() - start;
      analytics.trackPerformance(`${name}_failed`, duration, { 
        ...context, 
        error: error.message 
      });
      throw error;
    });
  }
  
  return handleResult(result);
}
