import { NextRequest } from 'next/server';
import { db } from '@/lib/db';
import { boards } from '@/lib/db/schema';
import { updateBoardSchema } from '@/lib/validations';
import { withLogging, createSuccessResponse, createErrorResponse, withDbLogging } from '@/lib/api-monitor';
import { logger } from '@/lib/logger';
import { eq } from 'drizzle-orm';

type Params = {
  params: {
    id: string;
  };
};

// GET /api/boards/[id] - Get specific board
export const GET = withLogging(async (request: NextRequest, { params }: Params) => {
  const { id } = await params;
  const requestId = request.headers.get('x-request-id') || 'unknown';
  const boardId = id;

  const board = await withDbLogging(
    () => db.select().from(boards).where(eq(boards.id, boardId)).limit(1),
    {
      table: 'boards',
      operation: 'SELECT_BY_ID',
      id: boardId,
      requestId,
    }
  );
  
  if (board.length === 0) {
    logger.warn('Board not found', { requestId, boardId });
    return createErrorResponse('Board not found', 404, { requestId });
  }

  logger.userActivity('board_viewed', { 
    requestId,
    boardId,
    boardName: board[0].name,
  });

  return createSuccessResponse(board[0], { requestId });
});

// PUT /api/boards/[id] - Update board
export const PUT = withLogging(async (request: NextRequest, { params }: Params) => {
  const requestId = request.headers.get('x-request-id') || 'unknown';
  const boardId = params.id;
  const body = await request.json();
  
  logger.info('Updating board', { 
    requestId,
    boardId,
    updateData: body,
  });
  
  const validation = updateBoardSchema.safeParse(body);
  if (!validation.success) {
    logger.warn('Board update validation failed', {
      requestId,
      boardId,
      errors: validation.error.issues,
    });
    return createErrorResponse(validation.error.issues[0].message, 400, { requestId });
  }

  const updatedBoard = await withDbLogging(
    () => db.update(boards)
      .set({
        ...validation.data,
        updatedAt: new Date(),
      })
      .where(eq(boards.id, boardId))
      .returning(),
    {
      table: 'boards',
      operation: 'UPDATE',
      id: boardId,
      requestId,
    }
  );

  if (updatedBoard.length === 0) {
    logger.warn('Board not found for update', { requestId, boardId });
    return createErrorResponse('Board not found', 404, { requestId });
  }

  logger.userActivity('board_updated', {
    requestId,
    boardId,
    boardName: updatedBoard[0].name,
    changes: validation.data,
  });

  return createSuccessResponse(updatedBoard[0], { requestId });
});

// DELETE /api/boards/[id] - Delete board
export const DELETE = withLogging(async (request: NextRequest, { params }: Params) => {
  const requestId = request.headers.get('x-request-id') || 'unknown';
  const boardId = params.id;

  logger.info('Deleting board', { requestId, boardId });

  const deletedBoard = await withDbLogging(
    () => db.delete(boards)
      .where(eq(boards.id, boardId))
      .returning(),
    {
      table: 'boards',
      operation: 'DELETE',
      id: boardId,
      requestId,
    }
  );

  if (deletedBoard.length === 0) {
    logger.warn('Board not found for deletion', { requestId, boardId });
    return createErrorResponse('Board not found', 404, { requestId });
  }

  logger.userActivity('board_deleted', {
    requestId,
    boardId,
    boardName: deletedBoard[0].name,
  });

  return createSuccessResponse({ message: 'Board deleted successfully' }, { requestId });
});
