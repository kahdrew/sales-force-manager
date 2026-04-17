# Architecture

## Overview

Sales Force Manager is a full-stack Next.js 16 application with MongoDB Atlas backend. It provides enterprise sales teams with tools for opportunity tracking, pipeline management, and sales methodology compliance (Command of the Message + MEDDPICC).

## Tech Stack

- **Frontend**: Next.js 16 App Router, React 19, TypeScript 5, Tailwind CSS 4
- **Backend**: Next.js API Routes (Route Handlers in `src/app/api/`)
- **Database**: MongoDB Atlas via Mongoose 9
- **UI Components**: shadcn/ui (Radix primitives + Tailwind)
- **Charts**: Recharts
- **Testing**: Vitest + React Testing Library + mongodb-memory-server

## Directory Structure

```
src/
├── app/                    # Next.js App Router pages and API routes
│   ├── api/               # REST API route handlers
│   │   ├── accounts/      # Account CRUD
│   │   ├── contacts/      # Contact CRUD
│   │   ├── opportunities/ # Opportunity CRUD + stage management
│   │   ├── meetings/      # Meeting CRUD
│   │   ├── activities/    # Activity logging
│   │   ├── forecasts/     # Forecast management
│   │   ├── inspections/   # Deal inspection CRUD
│   │   ├── coaching/      # Coaching session CRUD
│   │   ├── value-cards/   # Value card CRUD
│   │   ├── win-loss/      # Win/loss analysis CRUD
│   │   ├── mutual-action-plans/ # MAP CRUD
│   │   └── seed/          # Seed data endpoint
│   ├── accounts/          # Account pages
│   ├── contacts/          # Contact pages
│   ├── opportunities/     # Opportunity pages (list, detail, kanban)
│   ├── meetings/          # Meeting pages
│   ├── pipeline/          # Pipeline dashboard
│   ├── forecasting/       # Forecast view
│   ├── inspections/       # Deal inspection pages
│   ├── coaching/          # Coaching session pages
│   ├── value-cards/       # Value card pages
│   ├── win-loss/          # Win/loss analysis pages
│   ├── layout.tsx         # Root layout with sidebar
│   └── page.tsx           # Dashboard/home
├── components/            # Reusable UI components
│   ├── ui/               # shadcn/ui primitives (button, input, dialog, etc.)
│   ├── layout/           # Sidebar, header, page wrapper
│   ├── forms/            # Form components (account form, contact form, etc.)
│   ├── tables/           # Data table components
│   └── charts/           # Chart wrapper components
├── lib/                   # Shared utilities
│   ├── db.ts             # MongoDB/Mongoose connection singleton
│   ├── models/           # Mongoose schemas and models
│   │   ├── Account.ts
│   │   ├── Contact.ts
│   │   ├── Opportunity.ts
│   │   ├── Meeting.ts
│   │   ├── Activity.ts
│   │   ├── Forecast.ts
│   │   ├── DealInspection.ts
│   │   ├── CoachingSession.ts
│   │   ├── ValueCard.ts
│   │   ├── WinLoss.ts
│   │   └── MutualActionPlan.ts
│   ├── seed.ts           # Seed data script
│   └── utils.ts          # General utilities (formatting, validation)
└── types/                 # TypeScript type definitions
    └── index.ts           # Shared types and interfaces
```

## Data Flow

1. **Pages** (Server Components by default) fetch data via API routes or direct DB access
2. **Client Components** (forms, interactive elements) call API routes via fetch
3. **API Routes** use Mongoose models to interact with MongoDB Atlas
4. **MongoDB Connection** is a singleton cached across hot reloads (`src/lib/db.ts`)

## Key Patterns

- **Server Components** for data-heavy pages (lists, dashboards) — fetch data server-side
- **Client Components** for interactive elements (forms, modals, kanban drag-drop)
- **API Route Handlers** follow REST conventions: GET (list/detail), POST (create), PUT (update), DELETE (remove)
- **Mongoose Models** define schema validation, indexes, and virtuals
- **Error Handling**: API routes return consistent `{ error: string }` responses with appropriate HTTP status codes
- **Loading States**: Use Next.js `loading.tsx` files and Suspense boundaries

## Next.js 16 Route Handler Gotcha

- In this codebase on Next.js 16, dynamic route-handler `params` are Promise-based in handler signatures.
- Pattern: `export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) { const { id } = await params }`.
- If not awaited, handlers may fail typechecking and runtime assumptions around `params`.

## Mongoose Route-Handler Reliability Notes

- Import/register every Mongoose model that a route queries directly in that route file (or in imported model modules). Avoid relying on `mongoose.models.*` being pre-registered from other requests.
- Example risk seen in this repo: deriving related entity fields from `mongoose.models.Opportunity` can silently skip data when the model is not registered in-process for that request.

## Searchable Relationship Picker Pattern

- The shared `Select` UI component (`src/components/ui/select.tsx`) is a native `<select>` and is **not searchable**.
- For relationship fields that can grow (e.g., account/opportunity pickers), use the searchable combobox/popup pattern already implemented in `src/components/opportunities/OpportunityFormDialog.tsx` (Popover + Command list).

## Database Design Principles

- All models have `timestamps: true` (createdAt, updatedAt)
- References between models use MongoDB ObjectId with Mongoose `ref`
- Opportunity is the central entity — linked to Account, Contacts, Meetings, Activities, Inspections, MAPs, Win/Loss
- Account → Contacts (one-to-many)
- Account → Opportunities (one-to-many)
- Opportunity → Meetings (many-to-many via meeting.opportunityId)
- Value Cards are standalone (not linked to opportunities — reusable templates)

## Port Allocation

- 3100: Next.js dev server (only service needed)
