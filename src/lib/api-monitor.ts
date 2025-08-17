import { NextRequest, NextResponse } from 'next/server';
import { logger, LogContext } from './logger';

export interface ApiMetrics {
  requestCount: number;
  errorCount: number;
  totalDuration: number;
  averageDuration: number;
}

class ApiMonitor {
  private metrics: Map<string, ApiMetrics> = new Map();

  updateMetrics(endpoint: string, duration: number, isError: boolean): void {
    const current = this.metrics.get(endpoint) || {
      requestCount: 0,
      errorCount: 0,
      totalDuration: 0,
      averageDuration: 0,
    };

    current.requestCount += 1;
    current.totalDuration += duration;
    current.averageDuration = current.totalDuration / current.requestCount;
    
    if (isError) {
      current.errorCount += 1;
    }

    this.metrics.set(endpoint, current);

    // Log metrics every 100 requests or if error rate > 10%
    if (current.requestCount % 100 === 0 || (current.errorCount / current.requestCount) > 0.1) {
      logger.info('API Metrics', {
        endpoint,
        ...current,
        errorRate: current.errorCount / current.requestCount,
      });
    }
  }

  getMetrics(): Record<string, ApiMetrics> {
    return Object.fromEntries(this.metrics);
  }

  resetMetrics(): void {
    this.metrics.clear();
  }
}

const apiMonitor = new ApiMonitor();

export function withLogging<T extends unknown[]>(
  handler: (request: NextRequest, ...args: T) => Promise<NextResponse>
) {
  return async (request: NextRequest, ...args: T): Promise<NextResponse> => {
    const startTime = Date.now();
    const requestId = generateRequestId();
    const endpoint = getEndpointName(request);
    
    const context: LogContext = {
      requestId,
      endpoint,
    };

    // Log incoming request
    logger.apiRequest(request, context);

    try {
      const response = await handler(request, ...args);
      const duration = Date.now() - startTime;
      const statusCode = response.status;
      
      // Log response
      logger.apiResponse(request, statusCode, duration, context);
      
      // Update metrics
      apiMonitor.updateMetrics(endpoint, duration, statusCode >= 400);
      
      // Add monitoring headers
      response.headers.set('x-request-id', requestId);
      response.headers.set('x-response-time', duration.toString());
      
      return response;
    } catch (error) {
      const duration = Date.now() - startTime;
      const statusCode = 500;
      
      logger.apiError(request, error as Error, statusCode, context);
      apiMonitor.updateMetrics(endpoint, duration, true);
      
      // Return error response with monitoring headers
      const errorResponse = NextResponse.json(
        { 
          error: 'Internal Server Error',
          requestId,
          timestamp: new Date().toISOString(),
        },
        { status: statusCode }
      );
      
      errorResponse.headers.set('x-request-id', requestId);
      errorResponse.headers.set('x-response-time', duration.toString());
      
      return errorResponse;
    }
  };
}

export function createSuccessResponse<T>(
  data: T,
  options: {
    status?: number;
    requestId?: string;
    context?: LogContext;
  } = {}
): NextResponse {
  const { status = 200, requestId, context } = options;
  
  if (context) {
    logger.info('Success Response', { ...context, status, data: typeof data });
  }
  
  const response = NextResponse.json({
    success: true,
    data,
    timestamp: new Date().toISOString(),
    ...(requestId && { requestId }),
  }, { status });
  
  if (requestId) {
    response.headers.set('x-request-id', requestId);
  }
  
  return response;
}

export function createErrorResponse(
  message: string,
  status: number = 500,
  options: {
    requestId?: string;
    context?: LogContext;
    details?: unknown;
  } = {}
): NextResponse {
  const { requestId, context, details } = options;
  
  if (context) {
    logger.error('Error Response', new Error(message), { ...context, status, details });
  }
  
  const response = NextResponse.json({
    success: false,
    error: message,
    timestamp: new Date().toISOString(),
    ...(requestId && { requestId }),
    ...(details && typeof details === 'object' && details !== null ? { details } : {}),
  }, { status });
  
  if (requestId) {
    response.headers.set('x-request-id', requestId);
  }
  
  return response;
}

function generateRequestId(): string {
  return Math.random().toString(36).substring(2) + Date.now().toString(36);
}

function getEndpointName(request: NextRequest): string {
  const url = new URL(request.url);
  const path = url.pathname;
  
  // Normalize dynamic routes
  const normalizedPath = path
    .replace(/\/\d+/g, '/[id]')
    .replace(/\/[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}/gi, '/[uuid]');
  
  return `${request.method} ${normalizedPath}`;
}

// Database operation wrapper with logging
export async function withDbLogging<T>(
  operation: () => Promise<T>,
  context: {
    table: string;
    operation: string;
    id?: string;
    requestId?: string;
  }
): Promise<T> {
  const startTime = Date.now();
  
  try {
    const result = await operation();
    const duration = Date.now() - startTime;
    
    logger.dbQuery(context.operation, context.table, duration, {
      requestId: context.requestId,
      recordId: context.id,
    });
    
    return result;
  } catch (error) {
    const duration = Date.now() - startTime;
    
    logger.dbError(context.operation, context.table, error as Error, {
      requestId: context.requestId,
      recordId: context.id,
      duration,
    });
    
    throw error;
  }
}

// Export the monitor instance
export { apiMonitor };

// Health check endpoint helper
export function createHealthResponse(): NextResponse {
  const metrics = apiMonitor.getMetrics();
  const memoryUsage = process.memoryUsage();
  
  const healthData = {
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    memory: {
      used: Math.round(memoryUsage.heapUsed / 1024 / 1024),
      total: Math.round(memoryUsage.heapTotal / 1024 / 1024),
      external: Math.round(memoryUsage.external / 1024 / 1024),
    },
    metrics: Object.keys(metrics).length > 0 ? metrics : undefined,
  };
  
  logger.info('Health Check', healthData);
  
  return NextResponse.json(healthData);
}
