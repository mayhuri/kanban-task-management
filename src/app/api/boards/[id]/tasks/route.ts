import { NextRequest } from 'next/server';
import { db } from '@/lib/db';
import { tasks, boards } from '@/lib/db/schema';
import { createTaskSchema } from '@/lib/validations';
import { createErrorResponse, createSuccessResponse, withErrorHandler } from '@/lib/utils';
import { eq, max } from 'drizzle-orm';

type Params = {
  params: {
    id: string;
  };
};

// GET /api/boards/[id]/tasks - Get all tasks for a board
export const GET = withErrorHandler(async (request: NextRequest, { params }: Params) => {
  // First check if board exists
  const board = await db.select().from(boards).where(eq(boards.id, params.id)).limit(1);
  if (board.length === 0) {
    return createErrorResponse('Board not found', 404);
  }

  const allTasks = await db.select()
    .from(tasks)
    .where(eq(tasks.boardId, params.id))
    .orderBy(tasks.status, tasks.position);

  return createSuccessResponse(allTasks);
});

// POST /api/boards/[id]/tasks - Create new task
export const POST = withErrorHandler(async (request: NextRequest, { params }: Params) => {
  const body = await request.json();
  
  // First check if board exists
  const board = await db.select().from(boards).where(eq(boards.id, params.id)).limit(1);
  if (board.length === 0) {
    return createErrorResponse('Board not found', 404);
  }

  const validation = createTaskSchema.safeParse(body);
  if (!validation.success) {
    return createErrorResponse(validation.error.issues[0].message, 400);
  }

  // Get the next position for the task status
  const maxPositionResult = await db.select({ maxPos: max(tasks.position) })
    .from(tasks)
    .where(eq(tasks.boardId, params.id))
    .limit(1);

  const nextPosition = (maxPositionResult[0]?.maxPos ?? -1) + 1;

  const newTask = await db.insert(tasks)
    .values({
      boardId: params.id,
      title: validation.data.title,
      description: validation.data.description,
      status: validation.data.status,
      position: validation.data.position || nextPosition,
      updatedAt: new Date(),
    })
    .returning();

  return createSuccessResponse(newTask[0], 201);
});
