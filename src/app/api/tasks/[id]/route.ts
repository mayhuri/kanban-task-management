import { NextRequest } from 'next/server';
import { db } from '@/lib/db';
import { tasks } from '@/lib/db/schema';
import { updateTaskSchema } from '@/lib/validations';
import { createErrorResponse, createSuccessResponse, withErrorHandler } from '@/lib/utils';
import { eq } from 'drizzle-orm';

type Params = {
  params: {
    id: string;
  };
};

// GET /api/tasks/[id] - Get specific task
export const GET = withErrorHandler(async (request: NextRequest, { params }: Params) => {
  const task = await db.select().from(tasks).where(eq(tasks.id, params.id)).limit(1);
  
  if (task.length === 0) {
    return createErrorResponse('Task not found', 404);
  }

  return createSuccessResponse(task[0]);
});

// PUT /api/tasks/[id] - Update task
export const PUT = withErrorHandler(async (request: NextRequest, { params }: Params) => {
  const body = await request.json();
  
  const validation = updateTaskSchema.safeParse(body);
  if (!validation.success) {
    return createErrorResponse(validation.error.issues[0].message, 400);
  }

  const updatedTask = await db.update(tasks)
    .set({
      ...validation.data,
      updatedAt: new Date(),
    })
    .where(eq(tasks.id, params.id))
    .returning();

  if (updatedTask.length === 0) {
    return createErrorResponse('Task not found', 404);
  }

  return createSuccessResponse(updatedTask[0]);
});

// DELETE /api/tasks/[id] - Delete task
export const DELETE = withErrorHandler(async (request: NextRequest, { params }: Params) => {
  const deletedTask = await db.delete(tasks)
    .where(eq(tasks.id, params.id))
    .returning();

  if (deletedTask.length === 0) {
    return createErrorResponse('Task not found', 404);
  }

  return createSuccessResponse({ message: 'Task deleted successfully' });
});
