# Environment

Environment variables, external dependencies, and setup notes.

**What belongs here:** Required env vars, external API keys/services, dependency quirks, platform-specific notes.
**What does NOT belong here:** Service ports/commands (use `.factory/services.yaml`).

---

## Required Environment Variables

| Variable | Description | Location |
|----------|-------------|----------|
| `MONGODB_URI` | MongoDB Atlas connection string | `.env.local` |

## External Dependencies

- **MongoDB Atlas**: Cloud-hosted database. Connection string provided via `MONGODB_URI` env var.
  - For testing: `mongodb-memory-server` provides an in-memory MongoDB instance (no Atlas needed for tests)
  - The placeholder URI in `.env.local` will fail to connect — user must provide real Atlas URI for runtime

## Key Dependencies

| Package | Purpose |
|---------|---------|
| `mongoose` | MongoDB ODM with schema validation |
| `mongodb-memory-server` | In-memory MongoDB for testing |
| `vitest` | Test runner |
| `@testing-library/react` | React component testing |
| `recharts` | Charts and visualizations |
| `shadcn/ui` | UI component primitives (installed via `npx shadcn@latest add`) |
| `lucide-react` | Icons |
| `date-fns` | Date formatting and manipulation |
| `clsx` + `tailwind-merge` | Conditional class merging |

## Platform Notes

- Node.js v20.20.2 on macOS
- npm 10.8.2 (no pnpm/yarn/bun)
- Next.js 16.2.4 with Turbopack

## Testing Caveat: `src/lib/db.ts` Import Behavior

- `src/lib/db.ts` validates `MONGODB_URI` at module load time and throws when missing.
- Route-handler unit tests that import files depending on `@/lib/db` must either:
  - set `process.env.MONGODB_URI` before importing the route module, or
  - mock `@/lib/db` (for example, `vi.mock('@/lib/db', () => ({ connectDB: vi.fn() }))`) before module import.
