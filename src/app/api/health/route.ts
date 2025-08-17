import { withLogging, createHealthResponse } from '@/lib/api-monitor';

export const GET = withLogging(async () => {
  return createHealthResponse();
});
