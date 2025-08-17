import { NextRequest } from 'next/server';
import { db } from '@/lib/db';
import { tasks, boards, columns } from '@/lib/db/schema';
import { createTaskSchema } from '@/lib/validations';
import { createErrorResponse, createSuccessResponse, withErrorHandler } from '@/lib/utils';
import { eq, and, desc } from 'drizzle-orm';
import { logger } from '@/lib/logger';

type Params = {
  params: {
    id: string;
  };
};

// GET /api/boards/[id]/tasks - Get all tasks for a board
export const GET = withErrorHandler(async (request: NextRequest, { params }: Params) => {
  const { id } = await params;
  
  // First check if board exists
  const board = await db.select().from(boards).where(eq(boards.id, id)).limit(1);
  if (board.length === 0) {
    return createErrorResponse('Board not found', 404);
  }

  const allTasks = await db.select()
    .from(tasks)
    .where(eq(tasks.boardId, id))
    .orderBy(tasks.columnId, tasks.position);

  return createSuccessResponse(allTasks);
});

// POST /api/boards/[id]/tasks - Create new task
export const POST = withErrorHandler(async (request: NextRequest, { params }: Params) => {
  const { id } = await params;
  const requestId = request.headers.get('x-request-id') || 'unknown';
  
  // First check if board exists
  const board = await db.select().from(boards).where(eq(boards.id, id)).limit(1);
  if (board.length === 0) {
    return createErrorResponse('Board not found', 404);
  }

  const body = await request.json();
  const validation = createTaskSchema.safeParse(body);

  if (!validation.success) {
    return createErrorResponse('Invalid task data', 400);
  }

  // Get columnId from body or find/create default column
  let columnId = validation.data.columnId;
  
  if (!columnId) {
    // Try to find the first column for this board
    const existingColumns = await db.select().from(columns)
      .where(eq(columns.boardId, id))
      .orderBy(columns.position)
      .limit(1);
    
    if (existingColumns.length > 0) {
      columnId = existingColumns[0].id;
    } else {
      // Create a default column if none exists
      const newColumn = await db.insert(columns)
        .values({
          boardId: id,
          name: 'To Do',
          position: 0
        })
        .returning({ id: columns.id });
      columnId = newColumn[0].id;
    }
  } else {
    // Verify that the provided columnId belongs to this board
    const columnExists = await db.select().from(columns)
      .where(and(eq(columns.id, columnId), eq(columns.boardId, id)))
      .limit(1);
    
    if (columnExists.length === 0) {
      return createErrorResponse('Invalid column ID', 400);
    }
  }

  // Get next position for this column
  const lastTask = await db.select({ position: tasks.position })
    .from(tasks)
    .where(and(eq(tasks.boardId, id), eq(tasks.columnId, columnId)))
    .orderBy(desc(tasks.position))
    .limit(1);

  const nextPosition = lastTask.length > 0 ? lastTask[0].position + 1 : 0;

  const newTask = await db.insert(tasks)
    .values({
      boardId: id,
      columnId: columnId,
      title: validation.data.title,
      description: validation.data.description,
      position: nextPosition
    })
    .returning();

  logger.info('Task created', { requestId, taskId: newTask[0].id, taskTitle: newTask[0].title });

  return createSuccessResponse(newTask[0], 201);
});
