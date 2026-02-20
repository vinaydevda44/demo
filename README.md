# CivilCost Pro - Construction Cost & Progress Management Platform

A production-ready full-stack SaaS web application for civil engineering project cost estimation and progress tracking.

## Features

- **Automated Cost Estimation**: Real-time cost calculation based on plot size, floors, and material type
- **Progress Tracking**: 4-phase construction progress timeline (Foundation → Structure → Plaster → Finishing)
- **Payment Management**: Track paid and pending payments with detailed history
- **Client Collaboration**: Share secure public links for client access without login
- **Role-Based Access**: Engineer and Client roles with appropriate permissions
- **Activity Logging**: Comprehensive audit trail of all project activities
- **Responsive Design**: Mobile-first design that works on all devices
- **Professional UI**: Clean, modern interface with construction-themed design

## Tech Stack

- **Frontend**: Next.js 14 (App Router), React, TypeScript
- **Styling**: Tailwind CSS, Shadcn UI Components
- **Charts**: Recharts
- **Backend**: Next.js API Routes
- **Database**: MongoDB with Mongoose
- **Authentication**: NextAuth.js with credentials provider
- **File Upload**: Cloudinary (configured, implementation ready)
- **Form Handling**: React Hook Form with Zod validation

## Architecture

### Folder Structure

```
demo/
├── src/
│   ├── app/                      # Next.js 14 App Router
│   │   ├── (auth)/              # Authentication pages (login, signup)
│   │   ├── (dashboard)/         # Protected dashboard routes
│   │   │   ├── dashboard/       # Main dashboard
│   │   │   ├── projects/        # Projects list and detail
│   │   │   ├── clients/         # Client management (placeholder)
│   │   │   ├── reports/         # Reports (placeholder)
│   │   │   └── settings/        # Settings (placeholder)
│   │   ├── project/public/      # Public client view (no auth)
│   │   ├── api/                 # API routes
│   │   │   ├── auth/           # NextAuth & signup
│   │   │   └── projects/       # Project CRUD operations
│   │   ├── layout.tsx          # Root layout
│   │   └── globals.css         # Global styles
│   ├── components/
│   │   ├── ui/                 # Shadcn UI base components
│   │   ├── layout/             # Sidebar, Topbar
│   │   ├── dashboard/          # Dashboard-specific components
│   │   ├── projects/           # Project-specific components
│   │   └── auth/               # Authentication forms
│   ├── lib/
│   │   ├── auth.ts             # NextAuth configuration
│   │   ├── db.ts               # MongoDB connection
│   │   ├── calculations.ts     # Cost calculation utilities
│   │   ├── cloudinary.ts       # Cloudinary config (ready for use)
│   │   └── utils.ts            # General utilities
│   ├── models/
│   │   ├── User.ts             # User model
│   │   ├── Project.ts          # Project model
│   │   ├── Payment.ts          # Payment model
│   │   └── ActivityLog.ts      # Activity log model
│   ├── types/
│   │   └── index.ts            # TypeScript type definitions
│   └── middleware.ts           # Route protection middleware
├── public/                      # Static assets
├── .env.example                 # Environment variables template
├── next.config.js
├── tailwind.config.ts
├── tsconfig.json
└── package.json
```

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- MongoDB Atlas account (or local MongoDB instance)
- Cloudinary account (for image uploads - optional for initial setup)

### Installation

1. **Clone the repository**
   ```bash
   cd demo
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**

   Copy `.env.example` to `.env.local`:
   ```bash
   cp .env.example .env.local
   ```

   Update `.env.local` with your credentials:
   ```env
   # MongoDB - Get from MongoDB Atlas
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/civilcost?retryWrites=true&w=majority

   # NextAuth - Generate random secret: openssl rand -base64 32
   NEXTAUTH_URL=http://localhost:3000
   NEXTAUTH_SECRET=your-random-secret-here-min-32-characters

   # Cloudinary - Get from Cloudinary dashboard
   CLOUDINARY_CLOUD_NAME=your-cloud-name
   CLOUDINARY_API_KEY=your-api-key
   CLOUDINARY_API_SECRET=your-api-secret
   ```

4. **Run the development server**
   ```bash
   npm run dev
   ```

5. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

### First Time Setup

1. Go to `/signup` and create an engineer account
2. Login with your credentials
3. Create your first project from the dashboard
4. Explore the features!

## Cost Calculation Logic

The platform uses a formula-based approach to estimate construction costs:

```
Total Cost = Plot Size (sq ft) × Number of Floors × Material Rate
```

**Material Rates (per sq ft):**
- Basic: ₹1,000
- Standard: ₹1,600
- Premium: ₹2,200

**Cost Breakdown Distribution:**
- Cement: 18%
- Steel: 25%
- Bricks: 15%
- Sand: 8%
- Labor: 30%
- Other Materials: 4%

## Key Features Implemented

### Authentication & Authorization
- ✅ User registration and login
- ✅ Role-based access control (Engineer/Client)
- ✅ Protected routes with middleware
- ✅ Session management with NextAuth

### Dashboard
- ✅ Summary metrics (active projects, costs, payments, progress)
- ✅ Cost distribution bar chart
- ✅ Recent activity feed
- ✅ Ongoing projects table with progress bars

### Project Management
- ✅ Create project with auto-cost calculation
- ✅ Live cost estimate preview
- ✅ Project list with filtering (All/Active/Completed/On-Hold)
- ✅ Detailed project view with progress tracking
- ✅ 4-phase progress timeline visualization
- ✅ Circular progress indicator
- ✅ Cost breakdown display

### Payment Tracking
- ✅ Payment summary (Paid/Pending/Balance Due)
- ✅ Payment history table
- ✅ Status badges (Paid/Pending)
- ⚠️ Add payment functionality (API ready, UI to be added)

### Client Access
- ✅ Public project view via secure token
- ✅ No login required for clients
- ✅ Read-only access to project data
- ✅ Clean, professional client-facing design

### Activity Logging
- ✅ Automatic logging of project creation
- ✅ Activity feed in dashboard and project detail
- ✅ User attribution and timestamps

## Database Models

### User
- name, email, password (hashed)
- role: engineer | client
- createdBy (for client accounts)

### Project
- name, location, plotSize, floors, materialType
- estimatedCost, costBreakdown
- currentPhase, progressPercentage, status
- images (array of Cloudinary URLs)
- publicToken (for client access)
- engineerId, clientId (references)

### Payment
- projectId (reference)
- amount, paymentDate, status, dueDate, notes

### ActivityLog
- projectId, userId (references)
- action (description), timestamp

## API Routes

### Authentication
- `POST /api/auth/signup` - Create new user account
- `POST /api/auth/signin` - Login (handled by NextAuth)
- `POST /api/auth/signout` - Logout (handled by NextAuth)

### Projects
- `GET /api/projects` - Get all projects for current user
- `POST /api/projects` - Create new project
- `GET /api/projects/[id]` - Get single project with payments and logs
- `PATCH /api/projects/[id]` - Update project details

### Future API Routes (Documented, Implementation Ready)
- `POST /api/projects/[id]/payments` - Add payment
- `PATCH /api/projects/[id]/progress` - Update progress phase
- `POST /api/projects/[id]/images` - Upload images to Cloudinary

## Design System

### Colors
- **Primary**: Blue (#3b82f6) - Buttons, links, active states
- **Neutral**: Gray scale - Backgrounds, text, borders
- **Success**: Green - Paid status, active projects
- **Warning**: Orange - Pending status, on-hold projects
- **Destructive**: Red - Errors, delete actions

### Typography
- **Font**: Inter (Google Fonts)
- **Headings**: Bold, hierarchical sizing
- **Body**: 14px, regular weight

### Components
- **Cards**: Rounded-2xl, soft shadows
- **Buttons**: Primary with hover states
- **Badges**: Rounded-full, status colors
- **Progress Bars**: Linear and circular

## Responsive Design

The application is fully responsive with breakpoints:
- **Mobile**: < 768px (sidebar hidden, stacked layouts)
- **Tablet**: 768px - 1024px (compact sidebar, 2-column grids)
- **Desktop**: > 1024px (full sidebar, 3-4 column grids)

## Security Features

- Password hashing with bcryptjs
- HTTP-only session cookies
- CSRF protection via NextAuth
- Server-side authorization checks
- Public token-based access for client views
- Input validation on all API routes

## Performance Optimizations

- Server Components by default (Next.js 14)
- Lazy loading of heavy components (charts)
- MongoDB indexes on frequently queried fields
- Cached database connections
- Image optimization with Next.js Image component (ready for Cloudinary)

## Future Enhancements

### Planned Features
- 🔲 Image upload and gallery (Cloudinary integrated, UI pending)
- 🔲 Payment form and management UI
- 🔲 Progress update UI for engineers
- 🔲 Client account creation by engineers
- 🔲 Invoice generation (PDF)
- 🔲 GST calculations
- 🔲 Vendor management
- 🔲 Email notifications
- 🔲 Report generation
- 🔲 Mobile app (React Native)

### Tech Debt & Improvements
- Add comprehensive error boundaries
- Implement optimistic updates
- Add loading skeletons
- Enhance form validations
- Add unit and integration tests
- Set up CI/CD pipeline
- Implement rate limiting
- Add API documentation (Swagger)

## Deployment

### Vercel (Recommended)

1. Push code to GitHub
2. Import project in Vercel
3. Set environment variables in Vercel dashboard
4. Deploy

### MongoDB Atlas Setup

1. Create a cluster
2. Add database user
3. Whitelist Vercel IPs (or use 0.0.0.0/0)
4. Get connection string and add to NEXTAUTH_URL

### Environment Variables

Make sure to set these in production:
- `MONGODB_URI` - Production MongoDB connection string
- `NEXTAUTH_URL` - Production domain (https://your-domain.com)
- `NEXTAUTH_SECRET` - Strong random string (32+ characters)
- `CLOUDINARY_*` - Cloudinary credentials for image uploads

## Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
npm run typecheck    # Run TypeScript type checking
```

## Contributing

This is a production-ready template. Feel free to:
- Fork and customize for your needs
- Add new features
- Improve existing functionality
- Report issues

## License

MIT License - feel free to use this project for commercial purposes.

## Support

For questions or issues:
- Check the code comments for implementation details
- Review the planning.md for architectural decisions
- Refer to Next.js and TypeScript documentation

---

**Built with ❤️ using Next.js 14, TypeScript, and Tailwind CSS**
