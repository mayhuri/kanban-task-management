import { NextRequest } from 'next/server';

export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

export interface LogContext extends Record<string, unknown> {
  requestId?: string;
  userId?: string;
  boardId?: string;
  taskId?: string;
  columnId?: string;
  method?: string;
  url?: string;
  statusCode?: number;
  duration?: number;
  userAgent?: string;
  ip?: string;
}

class Logger {
  private isDevelopment = process.env.NODE_ENV === 'development';
  private logLevel: LogLevel = (process.env.LOG_LEVEL as LogLevel) || 'info';

  private shouldLog(level: LogLevel): boolean {
    const levels: Record<LogLevel, number> = {
      debug: 0,
      info: 1,
      warn: 2,
      error: 3,
    };
    return levels[level] >= levels[this.logLevel];
  }

  private formatMessage(level: LogLevel, message: string, context?: LogContext): string {
    const timestamp = new Date().toISOString();
    const contextStr = context ? JSON.stringify(context, null, this.isDevelopment ? 2 : 0) : '';
    
    if (this.isDevelopment) {
      return `[${timestamp}] ${level.toUpperCase()}: ${message}\n${contextStr ? `Context: ${contextStr}` : ''}`;
    }
    
    return JSON.stringify({
      timestamp,
      level,
      message,
      ...context,
    });
  }

  debug(message: string, context?: LogContext): void {
    if (this.shouldLog('debug')) {
      console.log(this.formatMessage('debug', message, context));
    }
  }

  info(message: string, context?: LogContext): void {
    if (this.shouldLog('info')) {
      console.log(this.formatMessage('info', message, context));
    }
  }

  warn(message: string, context?: LogContext): void {
    if (this.shouldLog('warn')) {
      console.warn(this.formatMessage('warn', message, context));
    }
  }

  error(message: string, error?: Error, context?: LogContext): void {
    if (this.shouldLog('error')) {
      const errorContext = error ? {
        ...context,
        error: {
          name: error.name,
          message: error.message,
          stack: error.stack,
        }
      } : context;
      
      console.error(this.formatMessage('error', message, errorContext));
    }
  }

  // API-specific logging methods
  apiRequest(request: NextRequest, context?: LogContext): void {
    const requestContext: LogContext = {
      ...context,
      method: request.method,
      url: request.url,
      userAgent: request.headers.get('user-agent') || undefined,
      ip: this.getClientIP(request),
      requestId: this.generateRequestId(),
    };

    this.info('API Request', requestContext);
  }

  apiResponse(
    request: NextRequest,
    statusCode: number,
    duration: number,
    context?: LogContext
  ): void {
    const responseContext: LogContext = {
      ...context,
      method: request.method,
      url: request.url,
      statusCode,
      duration,
      requestId: context?.requestId,
    };

    const level = statusCode >= 400 ? 'warn' : 'info';
    this[level]('API Response', responseContext);
  }

  apiError(
    request: NextRequest,
    error: Error,
    statusCode: number,
    context?: LogContext
  ): void {
    const errorContext: LogContext = {
      ...context,
      method: request.method,
      url: request.url,
      statusCode,
      requestId: context?.requestId,
    };

    this.error('API Error', error, errorContext);
  }

  // Database operation logging
  dbQuery(operation: string, table: string, duration?: number, context?: LogContext): void {
    this.debug('Database Query', {
      ...context,
      operation,
      table,
      duration,
    });
  }

  dbError(operation: string, table: string, error: Error, context?: LogContext): void {
    this.error('Database Error', error, {
      ...context,
      operation,
      table,
    });
  }

  // Performance monitoring
  performance(operation: string, duration: number, context?: LogContext): void {
    const level = duration > 1000 ? 'warn' : 'info';
    this[level]('Performance', {
      ...context,
      operation,
      duration,
    });
  }

  // User activity tracking
  userActivity(action: string, context?: LogContext): void {
    this.info('User Activity', {
      ...context,
      action,
    });
  }

  private generateRequestId(): string {
    return Math.random().toString(36).substring(2) + Date.now().toString(36);
  }

  private getClientIP(request: NextRequest): string | undefined {
    const forwarded = request.headers.get('x-forwarded-for');
    const real = request.headers.get('x-real-ip');
    const connection = request.headers.get('x-connection-ip');
    
    if (forwarded) {
      return forwarded.split(',')[0].trim();
    }
    if (real) {
      return real;
    }
    if (connection) {
      return connection;
    }
    return undefined;
  }
}

export const logger = new Logger();

// Export utilities for performance measurement
export function measureTime<T>(operation: () => T | Promise<T>, name: string): Promise<T> | T {
  const start = Date.now();
  
  const handleResult = (result: T) => {
    const duration = Date.now() - start;
    logger.performance(name, duration);
    return result;
  };

  const result = operation();
  
  if (result instanceof Promise) {
    return result.then(handleResult).catch(error => {
      const duration = Date.now() - start;
      logger.performance(`${name} (failed)`, duration);
      throw error;
    });
  }
  
  return handleResult(result);
}

// Decorator for measuring async functions
export function measured(name?: string) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return function (target: any, propertyKey: string, descriptor: PropertyDescriptor) {
    const originalMethod = descriptor.value;
    const operationName = name || `${target.constructor.name}.${propertyKey}`;
    
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    descriptor.value = async function (...args: any[]) {
      return measureTime(() => originalMethod.apply(this, args), operationName);
    };
    
    return descriptor;
  };
}
