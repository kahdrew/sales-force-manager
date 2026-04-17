# Validation Contracts: Deal Management + Cross-Area

---

## Deal Inspection

### VAL-INSP-001: Deal inspection list page renders
Navigate to the deal inspections list page. The page displays a table or card list of all existing inspection records with columns/fields for inspection date, inspector name, associated opportunity, and deal risk level. If no inspections exist, an empty state message is shown.
Tool: agent-browser
Evidence: Screenshot of deal inspection list page showing table headers and at least one row (or empty state)

### VAL-INSP-002: Create inspection record with all MEDDPICC gap checkboxes
Open the create-inspection form for an existing opportunity. Fill in inspection date, select an inspector, and toggle each MEDDPICC gap checkbox: has_identified_pain, pain_quantified, champion_confirmed, economic_buyer_engaged, decision_criteria_set, decision_process_mapped, paper_process_understood, competition_identified, next_steps_confirmed, mutual_action_plan_active. Submit the form. The new inspection record is persisted and visible in the list with all checkbox values retained.
Tool: agent-browser
Evidence: Screenshot of form with all checkboxes checked, screenshot of saved record detail showing all values

### VAL-INSP-003: Create inspection record with CoTM alignment checks
Open the create-inspection form. Set the CoTM alignment fields: pbo_articulated, nc_articulated, before_after_documented, required_capabilities_mapped. Submit. The saved record accurately reflects all four CoTM alignment values.
Tool: agent-browser
Evidence: Screenshot of form with CoTM fields filled, screenshot of saved record detail confirming values

### VAL-INSP-004: Deal risk level selection and persistence
Create an inspection and set deal risk level to "low". Save and verify. Edit the inspection and change risk level to "medium". Save and verify. Edit again and change to "high". Save and verify. Only the three enum values (low/medium/high) are selectable.
Tool: agent-browser
Evidence: Screenshots of each risk level selection and the saved record reflecting the correct value

### VAL-INSP-005: Risk factors free-text field
Create an inspection record and enter multi-line text in the risk factors field. Save the record. Re-open it and confirm the full text (including line breaks) is preserved.
Tool: agent-browser
Evidence: Screenshot of risk factors field content before and after save

### VAL-INSP-006: Coaching notes field
Create an inspection record with coaching notes containing special characters (quotes, ampersands, angle brackets). Save and verify the text is stored and rendered correctly without XSS or encoding issues.
Tool: agent-browser
Evidence: Screenshot of coaching notes rendered correctly on detail view

### VAL-INSP-007: Action items with action, owner, and due date
Create an inspection record with at least two action items. Each action item has: action description, owner name, and due date. Save the record. View the detail page and confirm both action items display correctly with all three fields.
Tool: agent-browser
Evidence: Screenshot of action items section on inspection detail page showing multiple items

### VAL-INSP-008: View inspection history for an opportunity
Navigate to an opportunity that has at least three inspection records. Open the inspection history view. Confirm all inspections are listed in reverse chronological order with date, inspector, and risk level visible.
Tool: agent-browser
Evidence: Screenshot of inspection history list for a specific opportunity showing multiple entries ordered by date descending

### VAL-INSP-009: Edit an existing inspection
Open an existing inspection record and modify the risk level, add a new action item, and change a MEDDPICC checkbox value. Save the edit. Confirm the detail view reflects all changes and the original values that were not modified remain intact.
Tool: agent-browser
Evidence: Screenshot of edited record detail page showing updated and unchanged values

### VAL-INSP-010: Delete an inspection
From the inspection list or detail page, delete an inspection record. Confirm a confirmation dialog appears before deletion. After confirming, the record no longer appears in the inspection list or the opportunity's inspection history.
Tool: agent-browser
Evidence: Screenshot of confirmation dialog, screenshot of list after deletion showing record removed

### VAL-INSP-011: Risk assessment summary on opportunity detail
Navigate to an opportunity detail page that has inspection records. The risk assessment summary section displays the most recent inspection's risk level, key MEDDPICC gaps, and a count of open action items.
Tool: agent-browser
Evidence: Screenshot of opportunity detail page showing risk assessment summary section

### VAL-INSP-012: Form validation — required fields
Attempt to submit the create-inspection form with no fields filled. The form displays validation errors for required fields (at minimum: inspection date, inspector, and risk level). The form does not submit.
Tool: agent-browser
Evidence: Screenshot of form showing validation error messages for each required field

### VAL-INSP-013: Form validation — date format
Enter an invalid date string in the inspection date field (e.g., "not-a-date"). The form rejects the input with a validation error. Enter a valid date and confirm it is accepted.
Tool: agent-browser
Evidence: Screenshot of date validation error and subsequent successful entry

### VAL-INSP-014: Form validation — action item due date cannot be in the past
Add an action item with a due date in the past. The form shows a warning or validation message. Correct the date to a future date and confirm the form accepts it.
Tool: agent-browser
Evidence: Screenshot of past-date warning and corrected submission

---

## Mutual Action Plan

### VAL-MAP-001: Create MAP for an opportunity
Navigate to an opportunity and create a new Mutual Action Plan. Set the target close date. Save the MAP. Confirm the MAP is persisted and associated with the opportunity.
Tool: agent-browser
Evidence: Screenshot of MAP creation form and saved MAP detail showing target close date and opportunity link

### VAL-MAP-002: Add milestones with all required fields
Open a MAP and add a milestone with: name, target date, actual date (left blank initially), owner set to "customer", status set to "pending", and dependencies text. Save. Add a second milestone owned by "seller" with status "complete". Confirm both milestones display correctly.
Tool: agent-browser
Evidence: Screenshot of MAP showing two milestones with all field values

### VAL-MAP-003: Milestone status enum values
Create milestones and cycle through each status value: pending, complete, at_risk, missed. Verify each status is selectable and persists after save. No other status values are available in the dropdown.
Tool: agent-browser
Evidence: Screenshots of each status selected in the dropdown and saved

### VAL-MAP-004: Milestone owner enum values
Create a milestone and verify only "customer" and "seller" are available as owner options. Select each and save. Confirm persistence.
Tool: agent-browser
Evidence: Screenshot of owner dropdown showing exactly two options

### VAL-MAP-005: Backward planning from close date
Create a MAP with a target close date 60 days out. Add milestones. The milestones are arranged working backward from the close date. If the system auto-suggests milestones, they should count backward from the close date. Verify the timeline flows from first milestone to close date.
Tool: agent-browser
Evidence: Screenshot of milestone timeline showing backward-planned dates ending at the close date

### VAL-MAP-006: Edit milestones
Open an existing MAP and edit a milestone's name, target date, and status. Save. Confirm the changes are reflected in the MAP view and the original values of other milestones are unchanged.
Tool: agent-browser
Evidence: Screenshot of MAP before and after edit showing only the targeted milestone changed

### VAL-MAP-007: Reorder milestones
Open a MAP with at least three milestones. Reorder the milestones (via drag-and-drop or move buttons). Save. Confirm the new order persists after page reload.
Tool: agent-browser
Evidence: Screenshot of milestone order before and after reordering, plus after page reload

### VAL-MAP-008: Update milestone status
Change a milestone's status from "pending" to "complete" and set the actual date. Save. The milestone displays the actual completion date alongside the target date. The visual indicator changes to reflect the "complete" status.
Tool: agent-browser
Evidence: Screenshot of milestone showing both target and actual dates with completed status styling

### VAL-MAP-009: MAP visible on opportunity detail — Action Plan tab
Navigate to an opportunity detail page. Click the "Action Plan" tab. The MAP for this opportunity is displayed with all milestones, their statuses, and the target close date.
Tool: agent-browser
Evidence: Screenshot of opportunity detail page with Action Plan tab active, showing the MAP

### VAL-MAP-010: Visual timeline with status colors
View a MAP that has milestones in different statuses (pending, complete, at_risk, missed). The visual timeline uses distinct colors for each status. Verify each status has a visually distinguishable color.
Tool: agent-browser
Evidence: Screenshot of visual timeline showing at least three different status colors

### VAL-MAP-011: Overdue milestone highlighting
Create a MAP with a milestone whose target date is in the past and status is still "pending". Navigate to the MAP view. The overdue milestone is visually highlighted (e.g., red border, warning icon, or bold color) to distinguish it from on-track milestones.
Tool: agent-browser
Evidence: Screenshot of MAP showing an overdue milestone with distinct visual highlighting compared to non-overdue milestones

### VAL-MAP-012: Milestone dependencies display
Create a milestone with a dependency on another milestone. View the MAP. The dependency relationship is visible (e.g., dependency text, link, or line connecting the two milestones).
Tool: agent-browser
Evidence: Screenshot of MAP showing dependency relationship between milestones

### VAL-MAP-013: MAP target close date validation
Attempt to create a MAP with a target close date in the past. The form shows a validation error and prevents submission. Set a future date and confirm the form submits successfully.
Tool: agent-browser
Evidence: Screenshot of past-date validation error and successful future-date submission

---

## Win/Loss Analysis

### VAL-WL-001: Record win for a closed-won opportunity
Navigate to a closed-won opportunity. Create a win/loss record with outcome "won", primary reason, CoTM retrospective fields (attached to biggest problem = yes, PBOs quantified = yes, NCs articulated = yes, champion sold internally = yes), and lessons learned. Save. The record appears in the win/loss list.
Tool: agent-browser
Evidence: Screenshot of win record creation form filled out and the saved record in the list

### VAL-WL-002: Record loss for a closed-lost opportunity
Navigate to a closed-lost opportunity. Create a win/loss record with outcome "lost", primary reason, competitor name, MEDDPICC gaps at loss (select relevant gaps), CoTM retrospective (mark each field), and lessons learned. Save. The record includes the competitor field which is only relevant for losses.
Tool: agent-browser
Evidence: Screenshot of loss record showing competitor field populated and MEDDPICC gaps selected

### VAL-WL-003: Cannot create win/loss for open opportunities
Navigate to an opportunity that is still open (not closed-won or closed-lost). Attempt to access the win/loss creation form. The system prevents creation — either the button/link is disabled, hidden, or the form displays an error message stating the opportunity must be closed.
Tool: agent-browser
Evidence: Screenshot showing the disabled/hidden win/loss creation option on an open opportunity

### VAL-WL-004: Win/loss list page with all entries
Navigate to the win/loss list page. The page shows all recorded win/loss analyses with columns for opportunity name, outcome (won/lost), primary reason, date, and competitor (for losses).
Tool: agent-browser
Evidence: Screenshot of win/loss list page showing multiple entries with visible columns

### VAL-WL-005: Filter by outcome (won/lost)
On the win/loss list page, apply the filter for "won" only. Confirm only won records appear. Switch to "lost" only. Confirm only lost records appear. Clear the filter and confirm all records appear.
Tool: agent-browser
Evidence: Screenshots of filtered list showing only won, only lost, and all records

### VAL-WL-006: Filter by date range
On the win/loss list page, set a date range filter (e.g., last 30 days). Confirm only records within that range appear. Records outside the range are hidden.
Tool: agent-browser
Evidence: Screenshot of date-filtered list with visible date range picker and filtered results

### VAL-WL-007: Filter by competitor
On the win/loss list page, filter by a specific competitor name. Only loss records associated with that competitor are displayed.
Tool: agent-browser
Evidence: Screenshot of competitor-filtered list showing only matching records

### VAL-WL-008: Win/loss detail page
Click on a win/loss record from the list. The detail page shows all fields: outcome, primary reason, competitor (if loss), full CoTM retrospective, MEDDPICC gaps at loss, and lessons learned in a readable layout.
Tool: agent-browser
Evidence: Screenshot of win/loss detail page showing all fields

### VAL-WL-009: CoTM retrospective fields
Create a win/loss record and fill in each CoTM retrospective field: "attached to biggest problem?", "PBOs quantified?", "NCs articulated?", "champion sold internally?". Each is a boolean/yes-no field. Save and verify all four values persist correctly.
Tool: agent-browser
Evidence: Screenshot of CoTM retrospective section on detail page showing all four fields

### VAL-WL-010: MEDDPICC gaps at loss
Create a loss record and select multiple MEDDPICC gaps (e.g., champion_confirmed, decision_criteria_set, competition_identified). Save and verify the selected gaps are displayed on the detail page.
Tool: agent-browser
Evidence: Screenshot of MEDDPICC gaps section on loss detail page

### VAL-WL-011: Analytics — win rate by competitor
Navigate to win/loss analytics. View the "win rate by competitor" chart or table. It shows each competitor faced, total deals, wins, losses, and win rate percentage. Data matches the underlying win/loss records.
Tool: agent-browser
Evidence: Screenshot of win rate by competitor analytics view

### VAL-WL-012: Analytics — common loss reasons
Navigate to win/loss analytics. View the "common loss reasons" breakdown. It lists loss reasons ranked by frequency. Each reason shows a count and percentage.
Tool: agent-browser
Evidence: Screenshot of common loss reasons analytics

### VAL-WL-013: Analytics — MEDDPICC gap patterns
Navigate to win/loss analytics. View the "MEDDPICC gap patterns" visualization. It shows which MEDDPICC gaps appear most frequently in losses, enabling identification of systemic qualification weaknesses.
Tool: agent-browser
Evidence: Screenshot of MEDDPICC gap patterns chart or table

---

## Value Cards

### VAL-VC-001: Value card list page renders
Navigate to the value cards list page. The page displays all existing value cards with solution name and elevator pitch preview. If no cards exist, an empty state is shown.
Tool: agent-browser
Evidence: Screenshot of value card list page showing entries or empty state

### VAL-VC-002: Create value card with all fields
Create a new value card with: solution name, elevator pitch, at least one "problem we solve" entry (with problem, persona, industry), at least one required capability (with differentiation level), at least one PBO (with quantified example), at least one NC (with cost of inaction), at least one proof point (customer, metric, result), at least one trap-setting question, and at least one competitive differentiator (us, competitor, gap). Save the card. All fields persist correctly.
Tool: agent-browser
Evidence: Screenshot of completed creation form and saved value card detail showing all sections

### VAL-VC-003: Problems we solve — structured entries
Create a value card and add three "problems we solve" entries, each with different problem, persona, and industry values. Save. The detail view shows all three entries with their structured fields.
Tool: agent-browser
Evidence: Screenshot of problems-we-solve section showing three entries with problem/persona/industry

### VAL-VC-004: Required capabilities with differentiation level
Add required capabilities to a value card. Each capability has a differentiation level (e.g., unique, shared, table stakes). Save and verify the differentiation levels display on the detail view.
Tool: agent-browser
Evidence: Screenshot of required capabilities section showing differentiation levels

### VAL-VC-005: PBOs with quantified examples
Add PBOs to a value card, each with a quantified example (e.g., "Reduce cycle time by 40%"). Save and verify the quantified examples are preserved and displayed.
Tool: agent-browser
Evidence: Screenshot of PBOs section on value card detail

### VAL-VC-006: Negative consequences with cost of inaction
Add NCs to a value card, each with a cost of inaction description. Save and verify.
Tool: agent-browser
Evidence: Screenshot of NCs section on value card detail showing cost of inaction text

### VAL-VC-007: Proof points with customer, metric, result
Add proof points to a value card with customer name, metric, and result for each. Save. The detail view shows all proof points in a structured format.
Tool: agent-browser
Evidence: Screenshot of proof points section showing customer/metric/result structure

### VAL-VC-008: Trap-setting questions
Add multiple trap-setting questions to a value card. Save. The detail view lists all questions.
Tool: agent-browser
Evidence: Screenshot of trap-setting questions section on value card detail

### VAL-VC-009: Competitive differentiators with us/competitor/gap
Add competitive differentiator entries with "our approach", "competitor approach", and "gap" for each. Save and verify the three-column comparison is displayed correctly.
Tool: agent-browser
Evidence: Screenshot of competitive differentiators section showing us/competitor/gap columns

### VAL-VC-010: Edit value card
Open an existing value card, modify the elevator pitch, add a new proof point, and remove a trap-setting question. Save. The detail view reflects all changes.
Tool: agent-browser
Evidence: Screenshot of edited value card detail showing changes

### VAL-VC-011: Delete value card
Delete a value card from the list or detail page. A confirmation dialog appears. After confirming, the card no longer appears in the list.
Tool: agent-browser
Evidence: Screenshot of confirmation dialog and list page after deletion

### VAL-VC-012: Value card detail view with formatted layout
View a fully populated value card. The detail page organizes content into clearly labeled sections: elevator pitch, problems we solve, required capabilities, PBOs, NCs, proof points, trap-setting questions, and competitive differentiators. Each section has a distinct visual treatment.
Tool: agent-browser
Evidence: Screenshot of full value card detail page showing all sections formatted

### VAL-VC-013: Value cards are not tied to opportunities
Confirm that value cards exist independently of opportunities. Navigate to the value cards list — there is no "opportunity" field on the form. Value cards persist even if all opportunities are deleted.
Tool: agent-browser
Evidence: Screenshot of value card creation form showing no opportunity field; value card list still intact after verifying no opportunity linkage

---

## Coaching Sessions

### VAL-COACH-001: Coaching session list page renders
Navigate to the coaching sessions list page. The page shows all sessions with columns for rep, manager, date, type, and opportunity reviewed. Empty state shown if no sessions exist.
Tool: agent-browser
Evidence: Screenshot of coaching session list page

### VAL-COACH-002: Create coaching session with all fields
Create a session with: rep name, manager name, date, type set to "deal_coaching", opportunity reviewed, at least one gap identified (MEDDPICC or messaging), at least one coaching action (action, skill area, follow-up date), MEDDPICC score, CoTM alignment score, and next best action. Save. All fields persist.
Tool: agent-browser
Evidence: Screenshot of completed form and saved session detail

### VAL-COACH-003: Session type enum values
Create sessions with each type: deal_coaching, skill_coaching, pipeline_review, forecast_call. Verify each type is selectable and saves correctly. No other type values exist.
Tool: agent-browser
Evidence: Screenshot of type dropdown showing exactly four options, and saved records for each type

### VAL-COACH-004: Gaps identified — MEDDPICC and messaging
Create a coaching session and identify gaps in both MEDDPICC areas (e.g., "champion_confirmed gap") and messaging areas (e.g., "PBO articulation weak"). Save. The detail page shows both categories of gaps.
Tool: agent-browser
Evidence: Screenshot of gaps identified section showing MEDDPICC and messaging gaps

### VAL-COACH-005: Coaching actions with action, skill area, follow-up date
Add multiple coaching actions to a session, each with action description, skill area, and follow-up date. Save. All actions display on the detail page with their three fields.
Tool: agent-browser
Evidence: Screenshot of coaching actions section on session detail

### VAL-COACH-006: MEDDPICC score and CoTM alignment score
Create a session with MEDDPICC score (numeric) and CoTM alignment score (numeric). Save. Both scores display on the detail page. Verify scores accept valid numeric ranges.
Tool: agent-browser
Evidence: Screenshot of scores on session detail page

### VAL-COACH-007: Next best action field
Create a session with a detailed next best action description. Save. The next best action is prominently displayed on the session detail page.
Tool: agent-browser
Evidence: Screenshot of next best action on session detail

### VAL-COACH-008: Edit coaching session
Open an existing session. Change the type, add a coaching action, and update the MEDDPICC score. Save. The detail page reflects all changes while preserving unchanged fields.
Tool: agent-browser
Evidence: Screenshot of edited session detail showing updated and preserved values

### VAL-COACH-009: Delete coaching session
Delete a session from the list or detail page. Confirmation dialog appears. After confirming, the session is removed from the list.
Tool: agent-browser
Evidence: Screenshot of confirmation dialog and list after deletion

### VAL-COACH-010: Session detail page layout
View a fully populated coaching session. The detail page shows all fields organized logically: header with rep/manager/date/type, opportunity link, scores, gaps, coaching actions, and next best action.
Tool: agent-browser
Evidence: Screenshot of full session detail page

### VAL-COACH-011: Filter sessions by type
On the coaching session list page, filter by "pipeline_review". Only pipeline review sessions appear. Clear the filter and all sessions return.
Tool: agent-browser
Evidence: Screenshots of filtered and unfiltered session lists

### VAL-COACH-012: Filter sessions by rep
Filter the coaching session list by a specific rep name. Only sessions for that rep appear.
Tool: agent-browser
Evidence: Screenshot of rep-filtered session list

### VAL-COACH-013: Filter sessions by date range
Filter the coaching session list by a date range. Only sessions within the range appear.
Tool: agent-browser
Evidence: Screenshot of date-range-filtered session list

---

## Cross-Area Flows

### VAL-CROSS-001: End-to-end deal lifecycle — account to win/loss
Create a new account. Add a contact to that account. Create an opportunity linked to the account and contact. Log a meeting against the opportunity. Run a deal inspection on the opportunity. Close the deal (set stage to closed-won). Create a win/loss analysis for the closed deal. Verify each entity is linked and navigable: account → opportunity → meeting → inspection → win/loss.
Tool: agent-browser
Evidence: Screenshots of each step in the flow and final navigation chain showing all linked entities

### VAL-CROSS-002: Opportunity stage progression updates pipeline dashboard
Note the current pipeline dashboard metrics (total value per stage). Change an opportunity's stage from "Discovery" to "Proposal". Navigate to the pipeline dashboard. The metrics update in real time: the old stage total decreases and the new stage total increases by the opportunity's value.
Tool: agent-browser
Evidence: Screenshot of pipeline dashboard before and after stage change showing updated values

### VAL-CROSS-003: Forecast category change reflects in forecast view
Change an opportunity's forecast category (e.g., from "Pipeline" to "Commit"). Navigate to the forecast view. The opportunity now appears under the "Commit" category and is removed from "Pipeline". Totals update accordingly.
Tool: agent-browser
Evidence: Screenshot of forecast view before and after category change

### VAL-CROSS-004: Account deletion cascade — prevents if has opportunities
Create an account with at least one opportunity. Attempt to delete the account. The system either prevents deletion with an error message ("Cannot delete account with existing opportunities") or warns about cascading deletion. If prevention: verify the account and opportunities remain intact. If cascade: verify all child opportunities, meetings, and inspections are also deleted.
Tool: agent-browser
Evidence: Screenshot of deletion prevention error or cascade warning, and verification of data state

### VAL-CROSS-005: Meeting appears on opportunity, account, and contact detail
Log a meeting linked to an opportunity, account, and contact. Navigate to the opportunity detail page — the meeting appears in the activity timeline. Navigate to the account detail page — the same meeting appears. Navigate to the contact detail page — the same meeting appears. All three views reference the same meeting record.
Tool: agent-browser
Evidence: Screenshots of the meeting appearing on opportunity detail, account detail, and contact detail pages

### VAL-CROSS-006: Sidebar navigation reaches every feature
Starting from any page, use only the sidebar navigation to reach each of the following: Accounts list, Contacts list, Opportunities list, Pipeline dashboard, Forecast view, Meetings list, Deal Inspections list, Win/Loss Analysis list, Value Cards list, Coaching Sessions list, Mutual Action Plans. No feature requires using browser back button to access.
Tool: agent-browser
Evidence: Screenshot of sidebar with all navigation links visible, and screenshots of each destination page reached via sidebar click

### VAL-CROSS-007: Deal inspection references opportunity MEDDPICC data
Set MEDDPICC qualification data on an opportunity (e.g., mark champion as confirmed, set decision criteria). Open the deal inspection form for that opportunity. The MEDDPICC gap checkboxes should reflect or pre-populate from the opportunity's current MEDDPICC state, enabling the inspector to see the current qualification status before assessing gaps.
Tool: agent-browser
Evidence: Screenshot of opportunity MEDDPICC data and inspection form showing pre-populated or referenced values

### VAL-CROSS-008: Value card content informs opportunity CoTM fields
Open a value card and note its PBOs and NCs. Navigate to an opportunity and open its CoTM fields. The system provides a way to reference or import value card content (e.g., a lookup, copy button, or suggestion). Verify that value card PBOs/NCs can be applied to the opportunity's CoTM fields.
Tool: agent-browser
Evidence: Screenshot showing the mechanism to apply value card content to opportunity CoTM fields

### VAL-CROSS-009: First-visit empty state — no accounts
Access the application with a clean database (no data). The dashboard or home page shows an appropriate empty state message (e.g., "No accounts yet. Create your first account to get started."). The empty state provides a clear call-to-action button or link to create the first account.
Tool: agent-browser
Evidence: Screenshot of empty state on first visit with CTA to create account

### VAL-CROSS-010: First-visit empty states — all list pages
With a clean database, navigate to each list page (Accounts, Contacts, Opportunities, Meetings, Deal Inspections, Win/Loss, Value Cards, Coaching Sessions). Each page shows a contextual empty state message and a create/add CTA rather than a blank or error page.
Tool: agent-browser
Evidence: Screenshots of empty states for each list page

### VAL-CROSS-011: Opportunity detail aggregates all related data
Navigate to an opportunity that has: meetings logged, a deal inspection, a mutual action plan, and MEDDPICC/CoTM data. The opportunity detail page surfaces or links to all of these: activity timeline (meetings), risk assessment (from inspection), Action Plan tab (MAP), qualification scores (MEDDPICC), and messaging (CoTM). The user does not need to navigate away to see a summary of each area.
Tool: agent-browser
Evidence: Screenshot of opportunity detail page showing all aggregated sections/tabs

### VAL-CROSS-012: Pipeline dashboard reflects real-time data after deal closure
Move an opportunity to "Closed Won" stage. Navigate to the pipeline dashboard. The closed deal is removed from the active pipeline stages and the total pipeline value decreases by the deal amount.
Tool: agent-browser
Evidence: Screenshot of pipeline dashboard before and after deal closure showing value adjustment

### VAL-CROSS-013: Cross-entity navigation — breadcrumbs and back links
Navigate from account → opportunity → deal inspection → back to opportunity → back to account. Each page provides breadcrumb navigation or back links that maintain context. The user never lands on a dead-end page with no way to return.
Tool: agent-browser
Evidence: Screenshots of breadcrumb trails on each page in the navigation chain

### VAL-CROSS-014: Coaching session links to opportunity inspection data
Create a coaching session that references an opportunity. The session form or detail page allows viewing or linking to the most recent deal inspection for that opportunity, enabling the coach to reference inspection findings during the coaching conversation.
Tool: agent-browser
Evidence: Screenshot of coaching session showing link or reference to the opportunity's inspection data

### VAL-CROSS-015: Concurrent filter state does not leak between pages
Apply filters on the Win/Loss list page (e.g., filter by "lost"). Navigate to the Coaching Sessions list page. No filters are pre-applied. Return to the Win/Loss list page. The previously applied filter is either preserved (sticky) or reset to default — but never leaks to other pages.
Tool: agent-browser
Evidence: Screenshots showing filters on Win/Loss page, clean Coaching Sessions page, and return to Win/Loss page
