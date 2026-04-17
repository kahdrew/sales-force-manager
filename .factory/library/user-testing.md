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
