# CivilCost Pro - Architecture Documentation

## Project Structure Explanation

This document explains the architecture and folder structure of the CivilCost Pro application.

## Folder Structure

```
demo/
├── src/                           # Source code directory
│   ├── app/                       # Next.js 14 App Router
│   ├── components/                # React components
│   ├── lib/                       # Utility libraries and configurations
│   ├── models/                    # MongoDB/Mongoose models
│   ├── types/                     # TypeScript type definitions
│   └── middleware.ts              # Next.js middleware for route protection
├── public/                        # Static assets
├── Configuration files...
└── README.md
```

## Core Directories

### `/src/app` - Next.js App Router

Next.js 14 uses a file-system based router. Every folder in `app` becomes a route.

#### Route Groups (parentheses folders)

- **(auth)/** - Login and signup pages
  - Not part of the URL path
  - Shares common layout for authentication pages
  - No sidebar/topbar

- **(dashboard)/** - Protected application routes
  - Requires authentication (enforced by middleware)
  - Shares layout with Sidebar + Topbar
  - Contains: dashboard, projects, clients, reports, settings

#### Special Files

- **layout.tsx** - Wraps page content, shared across route group
- **page.tsx** - The actual page component rendered at that route
- **route.ts** - API endpoint handler

#### API Routes (`/src/app/api`)

- **auth/[...nextauth]/** - NextAuth.js authentication handler
- **auth/signup/** - Custom signup endpoint
- **projects/** - Project CRUD operations
  - `route.ts` - GET all, POST create
  - `[id]/route.ts` - GET single, PATCH update

### `/src/components` - React Components

Organized by feature and type:

#### `/ui` - Base UI Components (Shadcn)
Reusable, unstyled components with consistent API:
- button.tsx, card.tsx, input.tsx, badge.tsx, progress.tsx, etc.
- Built on Radix UI primitives
- Customized with Tailwind CSS

#### `/layout` - Layout Components
- **Sidebar.tsx** - Collapsible navigation sidebar
- **Topbar.tsx** - Top navigation bar with breadcrumbs and user menu

#### `/dashboard` - Dashboard-Specific Components
- **SummaryCard.tsx** - Metric display cards
- **CostChart.tsx** - Recharts bar chart for cost visualization
- **ActivityFeed.tsx** - Recent activity timeline
- **ProjectsTable.tsx** - Projects table with progress bars

#### `/projects` - Project-Specific Components
- **ProjectForm.tsx** - Create/edit project form
- **CostEstimatePanel.tsx** - Live cost calculation preview
- **ProgressTimeline.tsx** - 4-phase progress visualization
- **ProgressCircle.tsx** - Circular progress indicator
- **CostBreakdownTable.tsx** - Material cost breakdown

#### `/auth` - Authentication Components
- **LoginForm.tsx** - Login form with validation
- **SignupForm.tsx** - Registration form

### `/src/lib` - Utilities and Configuration

#### Core Utilities

- **auth.ts** - NextAuth configuration
  - Credentials provider setup
  - JWT and session callbacks
  - Password verification with bcrypt

- **db.ts** - MongoDB connection
  - Singleton connection pattern
  - Connection caching for serverless
  - Error handling

- **calculations.ts** - Cost calculation logic
  - Material rates constants
  - Cost breakdown percentages
  - calculateProjectCost() function
  - Phase progress mapping

- **cloudinary.ts** - Cloudinary integration
  - Configuration
  - Upload helper functions
  - Delete helper functions

- **utils.ts** - General utilities
  - cn() - Tailwind class merging
  - formatCurrency() - Indian currency formatting
  - formatDate() - Date formatting
  - getTimeAgo() - Relative time display

### `/src/models` - Database Models

Mongoose schemas defining the database structure:

- **User.ts**
  - Fields: name, email, password, role, createdBy
  - Indexes: email (unique), role
  - Role: 'engineer' | 'client'

- **Project.ts**
  - Fields: name, location, plotSize, floors, materialType, estimatedCost, costBreakdown, currentPhase, progressPercentage, status, images, publicToken, engineerId, clientId
  - Indexes: engineerId, clientId, publicToken (unique), status
  - Embedded: CostBreakdown schema

- **Payment.ts**
  - Fields: projectId, amount, paymentDate, status, dueDate, notes
  - Indexes: projectId, status, compound (projectId + status)
  - Validation: dueDate required if status is 'pending'

- **ActivityLog.ts**
  - Fields: projectId, userId, action, timestamp
  - Indexes: (projectId + timestamp), timestamp
  - Auto-created on project actions

### `/src/types` - TypeScript Types

Centralized type definitions:

- **Interface Types**: IUser, IProject, IPayment, IActivityLog
- **Enum Types**: UserRole, ProjectStatus, MaterialType, ConstructionPhase, PaymentStatus
- **Extended Types**: Types with populated relationships
- **Form Input Types**: CreateProjectInput, UpdateProjectInput, etc.
- **Dashboard Types**: DashboardMetrics, CostChartData

## Architecture Patterns

### 1. Route Groups Pattern

```
(auth)/          → /login, /signup (no dashboard layout)
(dashboard)/     → /dashboard, /projects, etc. (with sidebar)
```

Benefits:
- Shared layouts without affecting URLs
- Clean route organization
- Easy to add new route groups

### 2. Server Components First

Default to Server Components for:
- Data fetching from database
- SEO-friendly pages
- Reduced JavaScript bundle

Client Components ('use client') only for:
- Forms with state
- Interactive UI (dropdowns, modals)
- Browser-only APIs

### 3. API Route Pattern

```
/api/resource/          → GET all, POST create
/api/resource/[id]/     → GET single, PATCH update, DELETE
/api/resource/[id]/sub/ → Nested resource operations
```

### 4. Component Composition

```
Page (Server Component)
  └─ Card (UI Component)
      └─ Form (Client Component)
          └─ Input (UI Component)
```

- Pages fetch data (server)
- Pass data as props to client components
- Client components handle interactivity

### 5. Data Flow

1. **User Action** (browser)
2. **API Route** (validates, authenticates)
3. **Database** (MongoDB via Mongoose)
4. **Activity Log** (auto-created)
5. **Response** (JSON)
6. **UI Update** (React state or page refresh)

## Security Architecture

### Authentication Flow

1. User submits credentials
2. NextAuth validates against database
3. Password compared with bcrypt
4. JWT token created with user data
5. Session cookie set (httpOnly, secure)
6. Subsequent requests include session

### Authorization Layers

1. **Middleware** (`middleware.ts`)
   - Protects dashboard routes
   - Redirects to login if no session

2. **API Route Checks**
   - Verify session exists
   - Check user role
   - Verify ownership (engineerId match)

3. **Database Queries**
   - Filter by userId
   - Role-based query constraints

### Public Access

Projects have a `publicToken` (UUID):
- `/project/public/[token]` - No auth required
- Token is cryptographically secure
- Read-only access
- No sensitive data exposed

## Database Architecture

### Relationships

```
User (Engineer)
  └─ Projects (one-to-many)
      ├─ Payments (one-to-many)
      └─ ActivityLogs (one-to-many)

User (Client)
  └─ Projects (one-to-many, via clientId)
```

### Indexes Strategy

- **Unique indexes**: email, publicToken
- **Query indexes**: engineerId, clientId, status
- **Compound indexes**: projectId + status, projectId + timestamp
- Purpose: Fast lookups, prevent duplicates

### Data Validation

- **Mongoose schema validation**: Required fields, min/max, enums
- **Pre-save hooks**: Custom validation (e.g., pending payment needs dueDate)
- **API validation**: Input sanitization, type checking

## State Management

### No Global State Library

Why? Server Components fetch data on server, no need for Redux/Context.

### State Types

1. **Server State** - Data from database
   - Fetched in Server Components
   - Passed as props
   - Revalidated on mutation

2. **Client State** - UI state
   - useState for forms, modals, sidebar toggle
   - react-hook-form for form state
   - No persistence needed

3. **Session State** - User authentication
   - Managed by NextAuth
   - Available via useSession() hook or getServerSession()

## Cost Calculation System

### Formula

```typescript
totalCost = plotSize × floors × materialRate

materialRate = {
  basic: 1000,
  standard: 1600,
  premium: 2200
}

breakdown = {
  cement: totalCost × 0.18,
  steel: totalCost × 0.25,
  bricks: totalCost × 0.15,
  sand: totalCost × 0.08,
  labor: totalCost × 0.30,
  other: totalCost × 0.04
}
```

### Live Calculation

1. User changes form field (plotSize, floors, materialType)
2. ProjectForm calls onDataChange callback
3. Parent component updates state
4. CostEstimatePanel re-renders with new values
5. useEffect triggers calculateProjectCost()
6. UI updates instantly

## Error Handling

### Client-Side

- Form validation errors (react-hook-form + inline display)
- API request errors (toast notifications via sonner)
- Upload errors (specific messages per failure type)

### Server-Side

- Try-catch blocks in all API routes
- Mongoose validation errors (400 status)
- Authentication errors (401 status)
- Authorization errors (403 status)
- Not found errors (404 status)
- Generic errors logged, 500 returned

### Error Response Format

```json
{
  "error": "Human-readable error message",
  "code": "ERROR_CODE" // optional
}
```

## Performance Considerations

### Server Components Benefits

- Reduced client JavaScript bundle
- Faster initial page load
- Direct database access (no API round-trip)
- SEO-friendly

### Database Optimization

- Indexed queries
- Selective field population
- Limit results (pagination ready)
- Lean queries (plain objects, not Mongoose documents)

### Image Optimization

- Cloudinary transformation URLs (ready to use)
- Next.js Image component (automatic optimization)
- Lazy loading (native browser support)

## Scalability Considerations

### Horizontal Scaling

- Stateless API routes (scale with serverless)
- MongoDB Atlas (auto-scaling)
- Vercel Edge Network (global CDN)

### Code Splitting

- Automatic by Next.js (per route)
- Dynamic imports for heavy components (charts)
- Lazy loaded images

### Caching Strategy

- Database connection cached (singleton)
- Static pages cached (Next.js)
- API responses cacheable (add headers)
- CDN caching (Vercel)

## Testing Strategy (Future)

### Unit Tests

- Utility functions (calculations, formatters)
- Pure components (UI components)
- Model validation logic

### Integration Tests

- API routes (request/response)
- Database operations (CRUD)
- Authentication flow

### E2E Tests

- Critical user flows (signup, create project, view project)
- Multi-browser testing
- Mobile responsive testing

## Deployment Architecture

### Vercel (Production)

```
Browser → Vercel Edge Network → Next.js Server → MongoDB Atlas
                ↓
           Cloudinary (Images)
```

### Environment Separation

- **Development**: localhost, local .env.local
- **Staging**: Vercel preview deployment
- **Production**: Vercel production, production env vars

### CI/CD Pipeline

1. Git push to GitHub
2. Vercel detects commit
3. Runs build (`npm run build`)
4. Runs type check
5. Deploys to preview URL
6. Merge to main → production deployment

## Future Architecture Enhancements

### Planned Improvements

1. **Microservices**
   - Separate invoice generation service
   - Image processing service
   - Notification service

2. **Caching Layer**
   - Redis for session storage
   - API response caching
   - Computed data caching (dashboard metrics)

3. **Event-Driven**
   - Event bus for activity logging
   - Webhooks for client notifications
   - Async job processing

4. **Real-Time Features**
   - WebSocket for live updates
   - Collaborative editing
   - Live progress tracking

5. **Mobile App**
   - React Native
   - Shared TypeScript types
   - REST API consumption

## Conventions

### Naming

- **Files**: PascalCase for components, camelCase for utilities
- **Folders**: kebab-case for routes, camelCase for feature folders
- **Variables**: camelCase
- **Constants**: UPPER_SNAKE_CASE
- **Types/Interfaces**: PascalCase with 'I' prefix for interfaces

### Code Organization

- One component per file
- Export component as default
- Co-locate types with component if component-specific
- Group related components in folders

### Import Order

1. React and Next.js imports
2. Third-party libraries
3. Internal utilities
4. Internal components
5. Types
6. Styles

---

This architecture is designed for:
- **Maintainability**: Clear structure, separation of concerns
- **Scalability**: Modular design, easy to extend
- **Performance**: Optimized data fetching, minimal client JS
- **Security**: Defense in depth, multiple validation layers
- **Developer Experience**: TypeScript, clear patterns, good tooling
