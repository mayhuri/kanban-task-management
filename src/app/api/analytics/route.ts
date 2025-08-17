import { NextRequest } from 'next/server';
import { withLogging, createSuccessResponse, createErrorResponse } from '@/lib/api-monitor';
import { logger } from '@/lib/logger';
import { z } from 'zod';

const analyticsEventSchema = z.object({
  event: z.string().min(1).max(100),
  properties: z.record(z.string(), z.unknown()).optional(),
  userId: z.string().optional(),
  sessionId: z.string().optional(),
});

export const POST = withLogging(async (request: NextRequest) => {
  const requestId = request.headers.get('x-request-id') || 'unknown';
  const body = await request.json();

  const validation = analyticsEventSchema.safeParse(body);
  if (!validation.success) {
    logger.warn('Analytics event validation failed', {
      requestId,
      errors: validation.error.issues,
      submittedData: body,
    });
    return createErrorResponse(validation.error.issues[0].message, 400, { requestId });
  }

  const { event, properties, userId, sessionId } = validation.data;
  
  // Log the analytics event
  logger.userActivity(event, {
    requestId,
    userId,
    sessionId,
    timestamp: new Date().toISOString(),
    userAgent: request.headers.get('user-agent') || undefined,
    ip: request.headers.get('x-forwarded-for') || 
        request.headers.get('x-real-ip') || 
        'unknown',
    properties,
  });

  // In a production app, you would also send this to your analytics service
  // like Google Analytics, Mixpanel, Amplitude, etc.
  
  return createSuccessResponse({ 
    message: 'Event tracked successfully',
    event,
    timestamp: new Date().toISOString(),
  }, { requestId });
});
