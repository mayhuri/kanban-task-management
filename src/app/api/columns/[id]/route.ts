import { NextRequest } from 'next/server';
import { db } from '@/lib/db';
import { columns, tasks } from '@/lib/db/schema';
import { createErrorResponse, createSuccessResponse, withErrorHandler } from '@/lib/utils';
import { eq } from 'drizzle-orm';

type Params = {
  params: {
    id: string;
  };
};

// PUT /api/columns/[id] - Update column
export const PUT = withErrorHandler(async (request: NextRequest, { params }: Params) => {
  const body = await request.json();
  
  const updatedColumn = await db.update(columns)
    .set({
      name: body.name,
      color: body.color,
      position: body.position,
      updatedAt: new Date(),
    })
    .where(eq(columns.id, params.id))
    .returning();

  if (updatedColumn.length === 0) {
    return createErrorResponse('Column not found', 404);
  }

  return createSuccessResponse(updatedColumn[0]);
});

// DELETE /api/columns/[id] - Delete column
export const DELETE = withErrorHandler(async (request: NextRequest, { params }: Params) => {
  // Check if column has tasks
  const columnTasks = await db.select()
    .from(tasks)
    .where(eq(tasks.columnId, params.id));

  if (columnTasks.length > 0) {
    return createErrorResponse('Cannot delete column that contains tasks. Move tasks to another column first.', 400);
  }

  const deletedColumn = await db.delete(columns)
    .where(eq(columns.id, params.id))
    .returning();

  if (deletedColumn.length === 0) {
    return createErrorResponse('Column not found', 404);
  }

  return createSuccessResponse({ message: 'Column deleted successfully' });
});
