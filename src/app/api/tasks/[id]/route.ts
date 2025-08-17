import { NextRequest } from 'next/server';
import { db } from '@/lib/db';
import { tasks } from '@/lib/db/schema';
import { updateTaskSchema } from '@/lib/validations';
import { withLogging, createSuccessResponse, createErrorResponse, withDbLogging } from '@/lib/api-monitor';
import { logger } from '@/lib/logger';
import { eq } from 'drizzle-orm';

type Params = {
  params: {
    id: string;
  };
};

// GET /api/tasks/[id] - Get specific task
export const GET = withLogging(async (request: NextRequest, { params }: Params) => {
  const { id } = await params;
  const requestId = request.headers.get('x-request-id') || 'unknown';
  const taskId = id;

  const task = await withDbLogging(
    () => db.select().from(tasks).where(eq(tasks.id, taskId)).limit(1),
    {
      table: 'tasks',
      operation: 'SELECT_BY_ID',
      id: taskId,
      requestId,
    }
  );
  
  if (task.length === 0) {
    logger.warn('Task not found', { requestId, taskId });
    return createErrorResponse('Task not found', 404, { requestId });
  }

  logger.userActivity('task_viewed', { 
    requestId,
    taskId,
    taskTitle: task[0].title,
  });

  return createSuccessResponse(task[0], { requestId });
});

// PUT /api/tasks/[id] - Update task
export const PUT = withLogging(async (request: NextRequest, { params }: Params) => {
  const { id } = await params;
  const requestId = request.headers.get('x-request-id') || 'unknown';
  const taskId = id;
  const body = await request.json();
  
  logger.info('Updating task', { 
    requestId,
    taskId,
    updateData: body,
  });
  
  const validation = updateTaskSchema.safeParse(body);
  if (!validation.success) {
    logger.warn('Task update validation failed', {
      requestId,
      taskId,
      errors: validation.error.issues,
    });
    return createErrorResponse(validation.error.issues[0].message, 400, { requestId });
  }

  const updatedTask = await withDbLogging(
    () => db.update(tasks)
      .set({
        ...validation.data,
        updatedAt: new Date(),
      })
      .where(eq(tasks.id, taskId))
      .returning(),
    {
      table: 'tasks',
      operation: 'UPDATE',
      id: taskId,
      requestId,
    }
  );

  if (updatedTask.length === 0) {
    logger.warn('Task not found for update', { requestId, taskId });
    return createErrorResponse('Task not found', 404, { requestId });
  }

  logger.userActivity('task_updated', {
    requestId,
    taskId,
    taskTitle: updatedTask[0].title,
    changes: validation.data,
  });

  return createSuccessResponse(updatedTask[0], { requestId });
});

// DELETE /api/tasks/[id] - Delete task
export const DELETE = withLogging(async (request: NextRequest, { params }: Params) => {
  const { id } = await params;
  const requestId = request.headers.get('x-request-id') || 'unknown';
  const taskId = id;

  logger.info('Deleting task', { requestId, taskId });

  const deletedTask = await withDbLogging(
    () => db.delete(tasks)
      .where(eq(tasks.id, taskId))
      .returning(),
    {
      table: 'tasks',
      operation: 'DELETE',
      id: taskId,
      requestId,
    }
  );

  if (deletedTask.length === 0) {
    logger.warn('Task not found for deletion', { requestId, taskId });
    return createErrorResponse('Task not found', 404, { requestId });
  }

  logger.userActivity('task_deleted', {
    requestId,
    taskId,
    taskTitle: deletedTask[0].title,
  });

  return createSuccessResponse({ message: 'Task deleted successfully' }, { requestId });
});
