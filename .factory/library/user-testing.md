# User Testing

Testing surface, required testing skills/tools, and resource cost classification.

---

## Validation Surface

### Web Browser (Primary Surface)

- **URL**: http://localhost:3100
- **Tool**: `agent-browser`
- **Setup**: Start dev server with `PORT=3100 npm run dev`
- **All CRUD operations** tested through the web UI
- **Dashboard/charts** validated visually via screenshots
- **Form validations** tested by submitting invalid data
- **Navigation** tested by clicking sidebar links and verifying page content

### API (Secondary Surface)

- **Base URL**: http://localhost:3100/api
- **Tool**: `curl` (for direct API testing when needed)
- **Used for**: Data verification, edge case testing that's faster via API

## Validation Concurrency

### agent-browser

- Machine: 24GB RAM, 10 CPU cores
- Baseline usage: ~6GB used
- Available headroom: ~18GB * 0.7 = ~12.6GB usable
- Per-instance cost: ~300MB browser + ~200MB dev server (shared) = ~300MB per additional validator
- **Max concurrent validators: 4**
- Rationale: 4 * 300MB = 1.2GB + 200MB shared dev server = 1.4GB total, well within 12.6GB budget. Conservative due to Next.js compilation overhead.

## Testing Notes

- No authentication — all pages are publicly accessible
- MongoDB must be connected (Atlas or memory-server) for any data operations
- Seed data should be loaded before testing to provide realistic data
- Dev server must be running before agent-browser can validate
- Sidebar labels may appear in both desktop/mobile nav DOM variants; prefer sidebar-scoped selectors in automation to avoid strict-mode duplicate match errors.
- In some agent-browser runs, network capture may return no requests; use `curl` to record endpoint status/evidence when this occurs.
- Contacts list can render multiple "Clear Filters" controls in empty/filter states; prefer targeted selectors (control-region scoped) to avoid ambiguous clicks.

## Flow Validator Guidance: agent-browser

- Use only the assigned assertion set and write output to the assigned flow report path.
- Use an isolated browser session per flow; never use the default browser session.
- Stay within app URL `http://localhost:3100` unless an assertion explicitly needs invalid-route testing (for 404 behavior).
- Do not modify `.env.local`, app source files, or global machine settings during validation.
- For shared-state safety, avoid destructive data operations unless required by your assigned assertions.
- Store screenshots and other evidence only under the assigned evidence directory.

## Setup Findings

- Current `.env.local` uses a placeholder Atlas URI (`cluster.mongodb.net`), which is not resolvable in this environment.
- Observed impact: `POST /api/seed` returns 500 (`querySrv ENOTFOUND _mongodb._tcp.cluster.mongodb.net`), so assertions requiring seeded persisted data may be blocked until a working MongoDB URI is available.
- Pipeline/Forecasting validation also confirmed `GET /api/pipeline`, `GET /api/forecasts`, and `GET /api/opportunities` return the same 500 DNS error while the placeholder URI is in use.
- For dashboard/forecast assertions, capture API status evidence via `curl` in addition to browser tooling because some `agent-browser` runs omit response status details from captured network artifacts.
- Practical fallback for user-testing in this environment: run the dev server with a runtime `MONGODB_URI` from `mongodb-memory-server` (without editing app code), then seed and validate flows against that instance.
