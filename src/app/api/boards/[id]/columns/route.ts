import { NextRequest } from 'next/server';
import { db } from '@/lib/db';
import { columns } from '@/lib/db/schema';
import { createErrorResponse, createSuccessResponse, withErrorHandler } from '@/lib/utils';
import { eq } from 'drizzle-orm';

type Params = {
  params: {
    id: string;
  };
};

// GET /api/boards/[id]/columns - Get all columns for a board
export const GET = withErrorHandler(async (request: NextRequest, { params }: Params) => {
  const { id } = await params;
  const boardColumns = await db.select()
    .from(columns)
    .where(eq(columns.boardId, id))
    .orderBy(columns.position);

  return createSuccessResponse(boardColumns);
});

// POST /api/boards/[id]/columns - Create a new column
export const POST = withErrorHandler(async (request: NextRequest, { params }: Params) => {
  const { id } = await params;
  const body = await request.json();
  
  if (!body.name) {
    return createErrorResponse('Column name is required', 400);
  }

  // Get the current max position for this board
  const existingColumns = await db.select()
    .from(columns)
    .where(eq(columns.boardId, id));

  const maxPosition = Math.max(...existingColumns.map(c => c.position), -1);

  const newColumn = await db.insert(columns)
    .values({
      boardId: id,
      name: body.name,
      color: body.color || '#6b7280',
      position: maxPosition + 1,
    })
    .returning();

  return createSuccessResponse(newColumn[0]);
});
