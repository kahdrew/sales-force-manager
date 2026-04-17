---
name: fullstack-worker
description: Full-stack Next.js worker for building pages, API routes, components, and database models
---

# Full-Stack Worker

NOTE: Startup and cleanup are handled by `worker-base`. This skill defines the WORK PROCEDURE.

## When to Use This Skill

Any feature that involves building Next.js pages, API route handlers, Mongoose models, React components, or data visualizations. This worker handles both frontend and backend work within the Next.js monolith.

## Required Skills

None — all verification is done via CLI commands (vitest, tsc, curl) and manual browser checks.

## Work Procedure

### 1. Understand the Feature

- Read `mission.md` for overall context
- Read `.factory/library/architecture.md` for directory structure and patterns
- Read `.factory/library/environment.md` for dependencies and env vars
- Read the feature's `description`, `preconditions`, `expectedBehavior`, and `verificationSteps`
- Identify which files need to be created or modified

### 2. Check Preconditions

- Verify all preconditions listed in the feature are met
- If a precondition is NOT met (e.g., a model doesn't exist, an API route is missing), STOP and return to orchestrator
- Check that required npm packages are installed. If not, install them: `npm install <package>`

### 3. Write Tests First (TDD)

- Create test file(s) BEFORE writing implementation
- For API routes: test the route handler directly using fetch against the running server or by importing the handler
- For components: use React Testing Library
- For models: test validation, defaults, and methods
- Tests should initially FAIL (red phase)
- Use `mongodb-memory-server` for database tests — never test against the real Atlas instance
- Run tests to confirm they fail: `npx vitest run <test-file> --reporter=verbose`

### 4. Implement

- Follow the directory structure in `.factory/library/architecture.md`
- **Mongoose Models** (`src/lib/models/`): Define schema with proper types, required fields, defaults, timestamps, indexes
- **API Routes** (`src/app/api/`): Use Next.js Route Handlers (GET, POST, PUT, DELETE exports). Always connect to DB first via `src/lib/db.ts`. Return proper status codes and `{ error }` responses.
- **Pages** (`src/app/`): Use Server Components by default. Client Components only for interactive elements (forms, modals, charts). Add `"use client"` directive.
- **Components** (`src/components/`): Extract reusable UI into `components/ui/` (shadcn pattern) and domain-specific components into their own files.
- **Styling**: Use Tailwind CSS utility classes. Follow shadcn/ui patterns for component variants.
- Ensure all TypeScript types are strict — no `any` unless absolutely necessary

### 5. Make Tests Pass (Green Phase)

- Run tests again: `npx vitest run <test-file> --reporter=verbose`
- Fix implementation until all tests pass
- Do NOT modify tests to make them pass — fix the implementation

### 6. Type Check and Lint

- Run `npx tsc --noEmit` — fix ALL type errors
- Run `npm run lint` — fix ALL lint errors
- These MUST pass before considering the feature done

### 7. Manual Verification

- Start the dev server if not running: `PORT=3100 npm run dev &`
- Use `curl` to test API endpoints directly:
  - Verify CRUD operations return correct status codes and data shapes
  - Test validation (submit invalid data, check for proper error responses)
- For UI features, verify the page renders by checking the HTTP response:
  - `curl -s http://localhost:3100/<path> | head -50`
- Check that new pages are accessible and render without errors

### 8. Commit

- Stage all changed files: `git add -A`
- Commit with a descriptive message: `git commit -m "feat: <description>"`

## Example Handoff

```json
{
  "salientSummary": "Built Account CRUD API routes (GET/POST/PUT/DELETE /api/accounts) with Mongoose model validation, plus the account list page with search and filter by segment/tier. Tests cover all 4 endpoints (12 cases). Typecheck and lint pass. Verified via curl: POST creates account (201), GET returns list with pagination, PUT updates (200), DELETE removes (204).",
  "whatWasImplemented": "Mongoose Account model with ICP tier, segment, industry, ARR fields. API routes at /api/accounts with full CRUD. Account list page at /accounts with DataTable component, search by name, filter by segment and tier dropdowns. Account create modal with form validation.",
  "whatWasLeftUndone": "",
  "verification": {
    "commandsRun": [
      {
        "command": "npx vitest run src/__tests__/api/accounts.test.ts --reporter=verbose",
        "exitCode": 0,
        "observation": "12 tests passing: GET list (3), GET by id (2), POST create (3), PUT update (2), DELETE (2)"
      },
      {
        "command": "npx tsc --noEmit",
        "exitCode": 0,
        "observation": "No type errors"
      },
      {
        "command": "npm run lint",
        "exitCode": 0,
        "observation": "No lint warnings or errors"
      },
      {
        "command": "curl -s -X POST http://localhost:3100/api/accounts -H 'Content-Type: application/json' -d '{\"name\":\"Acme Corp\",\"industry\":\"Technology\",\"segment\":\"Enterprise\",\"icpTier\":\"Tier 1\"}'",
        "exitCode": 0,
        "observation": "201 Created, returned account object with _id, timestamps"
      },
      {
        "command": "curl -s http://localhost:3100/api/accounts",
        "exitCode": 0,
        "observation": "200 OK, returned array with 1 account matching created data"
      }
    ],
    "interactiveChecks": [
      {
        "action": "Navigated to http://localhost:3100/accounts",
        "observed": "Account list page renders with table showing Acme Corp, search input, segment filter dropdown, tier filter dropdown"
      },
      {
        "action": "Clicked 'New Account' button, filled form with invalid data (empty name), submitted",
        "observed": "Form shows 'Name is required' validation error, does not submit"
      }
    ]
  },
  "tests": {
    "added": [
      {
        "file": "src/__tests__/api/accounts.test.ts",
        "cases": [
          { "name": "GET /api/accounts returns empty array initially", "verifies": "List endpoint works with no data" },
          { "name": "POST /api/accounts creates account with valid data", "verifies": "Create endpoint validates and persists" },
          { "name": "POST /api/accounts rejects missing required fields", "verifies": "Validation catches missing name/industry/segment" },
          { "name": "GET /api/accounts/:id returns specific account", "verifies": "Detail endpoint works" },
          { "name": "PUT /api/accounts/:id updates account", "verifies": "Update endpoint persists changes" },
          { "name": "DELETE /api/accounts/:id removes account", "verifies": "Delete endpoint works" }
        ]
      }
    ]
  },
  "discoveredIssues": []
}
```

## When to Return to Orchestrator

- A required Mongoose model referenced in preconditions does not exist
- A required API endpoint referenced in preconditions does not exist
- npm package installation fails
- MongoDB connection cannot be established (even with memory server for tests)
- Feature requirements are ambiguous or contradictory
- A pre-existing bug blocks implementation of this feature
- The feature scope is significantly larger than described
