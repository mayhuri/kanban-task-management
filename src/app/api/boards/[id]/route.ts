import { NextRequest } from 'next/server';
import { db } from '@/lib/db';
import { boards } from '@/lib/db/schema';
import { updateBoardSchema } from '@/lib/validations';
import { createErrorResponse, createSuccessResponse, withErrorHandler } from '@/lib/utils';
import { eq } from 'drizzle-orm';

type Params = {
  params: {
    id: string;
  };
};

// GET /api/boards/[id] - Get specific board
export const GET = withErrorHandler(async (request: NextRequest, { params }: Params) => {
  const board = await db.select().from(boards).where(eq(boards.id, params.id)).limit(1);
  
  if (board.length === 0) {
    return createErrorResponse('Board not found', 404);
  }

  return createSuccessResponse(board[0]);
});

// PUT /api/boards/[id] - Update board
export const PUT = withErrorHandler(async (request: NextRequest, { params }: Params) => {
  const body = await request.json();
  
  const validation = updateBoardSchema.safeParse(body);
  if (!validation.success) {
    return createErrorResponse(validation.error.issues[0].message, 400);
  }

  const updatedBoard = await db.update(boards)
    .set({
      ...validation.data,
      updatedAt: new Date(),
    })
    .where(eq(boards.id, params.id))
    .returning();

  if (updatedBoard.length === 0) {
    return createErrorResponse('Board not found', 404);
  }

  return createSuccessResponse(updatedBoard[0]);
});

// DELETE /api/boards/[id] - Delete board
export const DELETE = withErrorHandler(async (request: NextRequest, { params }: Params) => {
  const deletedBoard = await db.delete(boards)
    .where(eq(boards.id, params.id))
    .returning();

  if (deletedBoard.length === 0) {
    return createErrorResponse('Board not found', 404);
  }

  return createSuccessResponse({ message: 'Board deleted successfully' });
});
