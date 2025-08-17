# Task Management App - Requirements Breakdown

## Project Overview
Build a Kanban-style task management application with boards and tasks, similar to the provided screenshot. The app should have a clean, modern UI with proper state management and full CRUD functionality.

## Technical Stack
- **Frontend**: React 19, Next.js 15, TypeScript, Tailwind CSS
- **Backend**: Next.js API routes
- **Database**: PostgreSQL with Drizzle ORM
- **State Management**: React hooks (useState, useEffect, useContext)
- **Styling**: Custom components (no external libraries)

## Database Design

### Tables Structure
1. **Boards Table**
   - id (UUID, Primary Key)
   - name (VARCHAR, NOT NULL)
   - description (TEXT, OPTIONAL)
   - created_at (TIMESTAMP)
   - updated_at (TIMESTAMP)

2. **Tasks Table**
   - id (UUID, Primary Key)
   - board_id (UUID, Foreign Key → boards.id)
   - title (VARCHAR, NOT NULL)
   - description (TEXT, OPTIONAL)
   - status (ENUM: 'todo', 'doing', 'done')
   - position (INTEGER, for ordering within column)
   - created_at (TIMESTAMP)
   - updated_at (TIMESTAMP)

## API Routes Design

### Board Endpoints
- `GET /api/boards` - Get all boards
- `POST /api/boards` - Create new board
- `GET /api/boards/[id]` - Get specific board
- `PUT /api/boards/[id]` - Update board
- `DELETE /api/boards/[id]` - Delete board

### Task Endpoints
- `GET /api/boards/[id]/tasks` - Get all tasks for a board
- `POST /api/boards/[id]/tasks` - Create new task
- `PUT /api/tasks/[id]` - Update task
- `DELETE /api/tasks/[id]` - Delete task

## Frontend Components Architecture

### Component Hierarchy
```
App
├── Layout
├── BoardList
│   ├── BoardCard
│   └── NewBoardForm
└── BoardView
    ├── BoardHeader
    ├── TaskColumn (Todo, Doing, Done)
    │   ├── TaskCard
    │   └── NewTaskForm
    └── TaskModal (Create/Edit)
```

### State Management Structure
```typescript
// Global State Context
interface AppState {
  boards: Board[];
  currentBoard: Board | null;
  tasks: Task[];
  loading: boolean;
  error: string | null;
}

interface Board {
  id: string;
  name: string;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}

interface Task {
  id: string;
  boardId: string;
  title: string;
  description?: string;
  status: 'todo' | 'doing' | 'done';
  position: number;
  createdAt: Date;
  updatedAt: Date;
}
```

## Implementation Phases

### Phase 1: Database & Backend Setup ⭐ PRIORITY
1. Install and configure PostgreSQL, Drizzle ORM
2. Create database schema and migrations
3. Implement API routes with proper validation
4. Add error handling and logging
5. Test all endpoints

### Phase 2: Core Frontend Components ⭐ PRIORITY
1. Create basic layout and routing
2. Implement state management context
3. Build board list view
4. Create board detail view with columns
5. Add basic styling with Tailwind

### Phase 3: Task Management ⭐ PRIORITY
1. Implement task CRUD operations
2. Create task cards and forms
3. Add form validation
4. Connect frontend to backend APIs
5. Handle loading and error states

### Phase 4: UI Polish & UX ⭐ PRIORITY
1. Create high-fidelity design matching screenshot
2. Add hover states and interactions
3. Implement responsive design
4. Add animations and transitions
5. Optimize performance

### Phase 5: Advanced Features (If Time Permits)
1. Drag and drop functionality
2. Task reordering within columns
3. Additional status columns
4. Light/Dark mode toggle

## Form Validations

### Board Validation
- Name: Required, min 1 char, max 100 chars
- Description: Optional, max 500 chars

### Task Validation
- Title: Required, min 1 char, max 200 chars
- Description: Optional, max 1000 chars
- Status: Must be one of ['todo', 'doing', 'done']

## UI/UX Requirements

### Design System
- **Colors**: Dark theme with purple accents (matching screenshot)
- **Typography**: Clean, modern font stack
- **Layout**: Three-column Kanban layout
- **Interactions**: Smooth hover effects, loading states
- **Responsive**: Mobile-first approach

### Key UI Elements
1. **Sidebar**: Board navigation with "+ Create New Board"
2. **Main Area**: Three columns (Todo, Doing, Done)
3. **Task Cards**: Clean cards with title, subtask count
4. **Modals**: For creating/editing boards and tasks
5. **Buttons**: Consistent styling with hover states

## Performance Considerations
- Database indexing on frequently queried fields
- API response caching where appropriate
- Optimistic UI updates for better UX
- Pagination for large task lists
- Image optimization and lazy loading

## Error Handling Strategy
- Frontend: Toast notifications for user feedback
- Backend: Proper HTTP status codes and error messages
- Database: Transaction rollbacks for data consistency
- Logging: Structured logging for debugging

## Testing Strategy (If Time Permits)
- API endpoint testing
- Component unit tests
- Integration tests for critical user flows
- Database migration testing

## Success Criteria
✅ Users can create, read, update, delete boards
✅ Users can create, read, update, delete tasks
✅ Tasks are organized in three columns (Todo, Doing, Done)
✅ Form validations work properly
✅ UI matches provided screenshot closely
✅ App is responsive and works on mobile
✅ All interactions have proper hover states
✅ No external component libraries used
✅ PostgreSQL with Drizzle ORM implemented
✅ API follows REST conventions
✅ Proper error handling throughout

## Time Allocation Estimate
- Phase 1 (Backend): 2-3 hours
- Phase 2 (Core Frontend): 2-3 hours  
- Phase 3 (Task Management): 2-3 hours
- Phase 4 (UI Polish): 2-3 hours
- **Total**: 8-12 hours

## Next Steps
1. Set up database and install dependencies
2. Create database schema with Drizzle
3. Implement API routes
4. Build core React components
5. Connect frontend to backend
6. Polish UI and add responsive design
