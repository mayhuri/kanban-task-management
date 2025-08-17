import { NextRequest } from 'next/server';
import { withLogging, createSuccessResponse, apiMonitor } from '@/lib/api-monitor';
import { logger } from '@/lib/logger';

export const GET = withLogging(async (request: NextRequest) => {
  const requestId = request.headers.get('x-request-id') || 'unknown';
  
  logger.info('Metrics requested', { requestId });

  const metrics = apiMonitor.getMetrics();
  const systemInfo = {
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    memory: process.memoryUsage(),
    nodeVersion: process.version,
    platform: process.platform,
    env: process.env.NODE_ENV,
  };

  return createSuccessResponse({
    system: systemInfo,
    api: metrics,
  }, { requestId });
});
