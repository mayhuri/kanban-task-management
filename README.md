# Task Management App

A modern Kanban-style task management application built with Next.js, featuring comprehensive logging and analytics.

## Features

- **Kanban Board System**: Create and manage multiple boards with customizable columns
- **Task Management**: Drag-and-drop task organization with detailed task cards
- **Real-time Updates**: Responsive UI with optimistic updates
- **Comprehensive Logging**: Production-ready logging system for debugging and monitoring
- **Analytics Tracking**: User activity tracking for product insights
- **Performance Monitoring**: API response time and database query performance tracking
- **Health Monitoring**: System health checks and metrics collection

## Tech Stack

- **Frontend**: Next.js 15.4.6, React, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes
- **Database**: PostgreSQL with Drizzle ORM
- **State Management**: React Context with useReducer
- **Monitoring**: Custom logging and analytics system

## Getting Started

### Prerequisites

- Node.js 18+ 
- PostgreSQL database
- npm/yarn/pnpm

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd task-management-app
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env.local
```
Edit `.env.local` with your database credentials and configuration.

4. Run database migrations:
```bash
npm run db:generate
npm run db:migrate
```

5. Start the development server:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the application.

## Environment Configuration

Key environment variables:

- `DATABASE_URL`: PostgreSQL connection string
- `LOG_LEVEL`: Logging level (error, warn, info, debug)
- `NEXT_PUBLIC_ANALYTICS_ENABLED`: Enable/disable analytics tracking
- `ENABLE_PERFORMANCE_LOGGING`: Enable performance monitoring
- `SLOW_QUERY_THRESHOLD_MS`: Threshold for slow query warnings

See `.env.example` for complete configuration options.

## Logging and Monitoring

### Logging System

The application includes a comprehensive logging system (`src/lib/logger.ts`):

- **Multiple Log Levels**: Error, warn, info, debug
- **Performance Tracking**: API response times and database query performance
- **User Activity Logging**: Track user interactions and system events
- **Request Context**: Correlate logs with request IDs for debugging
- **Structured Logging**: JSON-formatted logs for easy parsing

### Analytics Tracking

Client-side analytics system (`src/lib/analytics.ts`):

- **Page View Tracking**: Automatic page navigation tracking
- **User Interaction Tracking**: Button clicks, form submissions
- **Kanban-Specific Events**: Board creation, task movements, etc.
- **Error Tracking**: Client-side error capture
- **Performance Metrics**: Frontend performance monitoring

### API Monitoring

All API endpoints include comprehensive monitoring:

- **Request/Response Logging**: Full API call tracking
- **Error Handling**: Detailed error context and stack traces  
- **Performance Metrics**: Response time measurement
- **Database Operations**: Query performance tracking

### Health Monitoring

Monitor system health via dedicated endpoints:

- `GET /api/health`: System health check
- `GET /api/metrics`: Performance metrics and statistics
- `POST /api/analytics`: Analytics event collection

## Database Schema

The application uses Drizzle ORM with the following main entities:

- **Boards**: Project containers with name and description
- **Columns**: Board sections (e.g., "To Do", "In Progress", "Done")  
- **Tasks**: Individual work items with title, description, and status

## API Endpoints

### Boards
- `GET /api/boards` - List all boards
- `POST /api/boards` - Create new board
- `GET /api/boards/[id]` - Get specific board
- `PUT /api/boards/[id]` - Update board
- `DELETE /api/boards/[id]` - Delete board

### Tasks
- `GET /api/boards/[id]/tasks` - List board tasks
- `POST /api/boards/[id]/tasks` - Create new task
- `GET /api/tasks/[id]` - Get specific task
- `PUT /api/tasks/[id]` - Update task
- `DELETE /api/tasks/[id]` - Delete task

### Monitoring
- `GET /api/health` - Health check
- `GET /api/metrics` - System metrics
- `POST /api/analytics` - Analytics events

## Development

### Project Structure
```
src/
├── app/                 # Next.js app router
│   ├── api/            # API endpoints
│   └── boards/         # Board pages
├── components/         # React components
│   ├── boards/        # Board-specific components
│   ├── tasks/         # Task-specific components  
│   └── ui/            # Reusable UI components
├── context/           # React context providers
├── lib/               # Utilities and configurations
│   ├── db/           # Database schema and connection
│   ├── hooks/        # Custom React hooks
│   └── utils/        # Helper functions
└── types/            # TypeScript type definitions
```

### Commands

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run db:generate` - Generate database migrations
- `npm run db:migrate` - Run database migrations
- `npm run db:studio` - Open Drizzle Studio

### Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## Production Deployment

### Vercel (Recommended)

1. Connect your repository to Vercel
2. Configure environment variables in Vercel dashboard
3. Deploy automatically on push to main branch

### Docker Deployment

```bash
# Build Docker image
docker build -t task-management-app .

# Run container
docker run -p 3000:3000 --env-file .env task-management-app
```

### Environment Setup

Ensure the following are configured in production:

- Database URL with proper credentials
- Log level set to 'info' or 'warn'
- Analytics enabled if desired
- Performance logging enabled for monitoring
- Health check endpoints accessible for load balancer

## Monitoring in Production

- Monitor `/api/health` endpoint for system status
- Collect metrics from `/api/metrics` for dashboards
- Set up log aggregation for the structured JSON logs
- Monitor performance metrics for optimization opportunities
- Track user analytics for product insights

## License

This project is licensed under the MIT License.
