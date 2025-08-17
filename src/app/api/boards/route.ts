import { NextRequest } from 'next/server';
import { db } from '@/lib/db';
import { boards, columns } from '@/lib/db/schema';
import { createBoardSchema } from '@/lib/validations';
import { withLogging, createSuccessResponse, createErrorResponse, withDbLogging } from '@/lib/api-monitor';
import { logger } from '@/lib/logger';

// GET /api/boards - Get all boards
export const GET = withLogging(async (request: NextRequest) => {
  const requestId = request.headers.get('x-request-id') || 'unknown';
  
  const allBoards = await withDbLogging(
    () => db.select().from(boards).orderBy(boards.createdAt),
    {
      table: 'boards',
      operation: 'SELECT_ALL',
      requestId,
    }
  );

  logger.userActivity('boards_list_viewed', { 
    requestId,
    boardCount: allBoards.length,
  });

  return createSuccessResponse(allBoards, { requestId });
});

// POST /api/boards - Create a new board
export const POST = withLogging(async (request: NextRequest) => {
  const requestId = request.headers.get('x-request-id') || 'unknown';
  const body = await request.json();
  
  logger.info('Creating new board', { 
    requestId,
    boardName: body.name,
  });
  
  const validation = createBoardSchema.safeParse(body);
  if (!validation.success) {
    logger.warn('Board validation failed', {
      requestId,
      errors: validation.error.issues,
      submittedData: body,
    });
    return createErrorResponse(validation.error.issues[0].message, 400, { requestId });
  }

  try {
    // Create the board
    const newBoard = await withDbLogging(
      () => db.insert(boards)
        .values({
          name: validation.data.name,
          description: validation.data.description,
          updatedAt: new Date(),
        })
        .returning(),
      {
        table: 'boards',
        operation: 'INSERT',
        requestId,
      }
    );

    const boardId = newBoard[0].id;

    // Create default columns for the new board
    const defaultColumns = [
      { name: 'TODO', color: '#49C4E5', position: 0 }, // Cyan like in the image
      { name: 'DOING', color: '#8471F2', position: 1 }, // Purple like in the image
      { name: 'DONE', color: '#67E2AE', position: 2 }, // Green like in the image
    ];

    await withDbLogging(
      () => db.insert(columns).values(
        defaultColumns.map(col => ({
          boardId,
          name: col.name,
          color: col.color,
          position: col.position,
        }))
      ),
      {
        table: 'columns',
        operation: 'INSERT_BATCH',
        id: boardId,
        requestId,
      }
    );

    logger.userActivity('board_created', {
      requestId,
      boardId,
      boardName: validation.data.name,
      columnsCreated: defaultColumns.length,
    });

    return createSuccessResponse(newBoard[0], { status: 201, requestId });
  } catch (error) {
    logger.error('Failed to create board', error as Error, {
      requestId,
      boardName: validation.data.name,
    });
    throw error;
  }
});
