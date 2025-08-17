import { NextRequest } from 'next/server';
import { db } from '@/lib/db';
import { boards } from '@/lib/db/schema';
import { createBoardSchema } from '@/lib/validations';
import { createErrorResponse, createSuccessResponse, withErrorHandler } from '@/lib/utils';

// GET /api/boards - Get all boards
export const GET = withErrorHandler(async () => {
  const allBoards = await db.select().from(boards).orderBy(boards.createdAt);
  return createSuccessResponse(allBoards);
});

// POST /api/boards - Create a new board
export const POST = withErrorHandler(async (request: NextRequest) => {
  const body = await request.json();
  
  const validation = createBoardSchema.safeParse(body);
  if (!validation.success) {
    return createErrorResponse(validation.error.issues[0].message, 400);
  }

  const newBoard = await db.insert(boards)
    .values({
      name: validation.data.name,
      description: validation.data.description,
      updatedAt: new Date(),
    })
    .returning();

  return createSuccessResponse(newBoard[0], 201);
});
