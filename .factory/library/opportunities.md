# Opportunities Invariants

- Stage transitions must go through `PUT /api/opportunities/[id]/stage`.
- Generic opportunity updates (`PUT /api/opportunities/[id]`) must not mutate `stage`.
- This preserves server-side invariants: exit-criteria enforcement, stage history recording, probability recalculation, and Closed Lost loss-reason validation.
