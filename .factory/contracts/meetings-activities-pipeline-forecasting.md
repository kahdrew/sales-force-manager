# Validation Contract: Meetings + Activities + Pipeline Dashboard + Forecasting

---

## Meetings

### VAL-MTG-001: Meeting List Page Loads
Navigate to the meetings list page. The page renders a list/table of meetings with columns for title, type, date/time, associated opportunity, and attendees. If meetings exist, rows are populated; if none exist, an empty state message is displayed.
Tool: agent-browser
Evidence: Screenshot of the meetings list page showing either populated rows or empty state.

### VAL-MTG-002: Filter Meetings by Type
On the meetings list page, apply a filter for meeting type (e.g., "Discovery"). Only meetings of that type appear in the list. Clear the filter and confirm all meetings reappear.
Tool: agent-browser
Evidence: Screenshot before filter, after filter applied showing reduced set, and after filter cleared showing full set.

### VAL-MTG-003: Filter Meetings by Date Range
On the meetings list page, set a start date and end date filter. Only meetings within that date range appear. Meetings outside the range are hidden.
Tool: agent-browser
Evidence: Screenshot showing filtered results with all visible meeting dates falling within the selected range.

### VAL-MTG-004: Filter Meetings by Opportunity
On the meetings list page, select a specific opportunity from the opportunity filter. Only meetings associated with that opportunity are shown.
Tool: agent-browser
Evidence: Screenshot showing filtered meetings all linked to the selected opportunity.

### VAL-MTG-005: Filter Meetings by Contact
On the meetings list page, select a specific contact from the contact/attendee filter. Only meetings where that contact is an attendee are shown.
Tool: agent-browser
Evidence: Screenshot showing filtered meetings all including the selected contact as an attendee.

### VAL-MTG-006: Create Meeting — All Fields
Navigate to the create meeting form. Fill in: title, type (select "Demo"), date/time, duration, associated opportunity, and associated contacts (attendees). Submit the form. The new meeting appears in the meetings list with all fields correctly saved.
Tool: agent-browser
Evidence: Screenshot of the filled form before submission and the meeting detail/list page after submission showing all saved fields.

### VAL-MTG-007: Create Meeting — All Meeting Types Available
Open the meeting type dropdown on the create meeting form. Verify all seven types are present: Discovery, Demo, POC Review, Business Case, Negotiation, QBR, Internal.
Tool: agent-browser
Evidence: Screenshot of the open type dropdown showing all seven options.

### VAL-MTG-008: Create Meeting — Required Field Validation
On the create meeting form, leave the title field empty and attempt to submit. A validation error is displayed for the title field. The form does not submit. Repeat for other required fields (date/time, type).
Tool: agent-browser
Evidence: Screenshot showing validation error messages for each required field when left empty.

### VAL-MTG-009: Create Meeting — Date Validation
On the create meeting form, enter an invalid date (e.g., nonsensical date string or past date if past dates are disallowed). The form shows a date validation error and does not submit.
Tool: agent-browser
Evidence: Screenshot showing the date validation error message.

### VAL-MTG-010: Meeting Notes — Structured Fields
Open an existing meeting's detail page. Navigate to or expand the meeting notes section. Verify structured fields are present: agenda, outcomes, next steps, and action items (each action item with owner and due date fields).
Tool: agent-browser
Evidence: Screenshot of the meeting notes section showing all structured fields.

### VAL-MTG-011: Meeting Notes — Add Action Item
On a meeting's detail/edit page, add an action item with text, an owner, and a due date. Save. The action item persists and is displayed with all three fields.
Tool: agent-browser
Evidence: Screenshot showing the newly added action item with text, owner, and due date displayed.

### VAL-MTG-012: Action Items — Open/Completed Status Toggle
On a meeting's detail page, locate an action item in "open" status. Toggle it to "completed." The status updates visually (e.g., strikethrough, checkmark, status badge). Toggle back to "open" and confirm it reverts.
Tool: agent-browser
Evidence: Screenshots showing the action item in open state, then completed state, then back to open.

### VAL-MTG-013: Edit Meeting
Open an existing meeting's detail page. Click edit. Change the title and the meeting type. Save. The meeting list and detail page reflect the updated title and type.
Tool: agent-browser
Evidence: Screenshot of the edit form with changes, and the updated detail page showing new values.

### VAL-MTG-014: Delete Meeting
From the meetings list or a meeting detail page, initiate deletion of a meeting. Confirm the deletion prompt. The meeting is removed from the list and is no longer accessible.
Tool: agent-browser
Evidence: Screenshot of the deletion confirmation, and the meetings list afterward showing the meeting is gone.

### VAL-MTG-015: Meeting Detail Page — Full Info Display
Navigate to a meeting's detail page. Verify it displays: title, type, date/time, duration, associated opportunity (linked), associated contacts/attendees, meeting notes, and action items.
Tool: agent-browser
Evidence: Screenshot of the full meeting detail page showing all information sections.

### VAL-MTG-016: Meetings on Opportunity Detail Page
Navigate to an opportunity detail page that has associated meetings. A meetings section is visible listing all meetings linked to that opportunity with title, date, and type.
Tool: agent-browser
Evidence: Screenshot of the opportunity detail page showing the meetings section with linked meetings.

### VAL-MTG-017: Meetings on Account Detail Page
Navigate to an account detail page that has associated meetings (via contacts or opportunities). A meetings section is visible listing relevant meetings.
Tool: agent-browser
Evidence: Screenshot of the account detail page showing the meetings section.

### VAL-MTG-018: Calendar/Chronological View
Navigate to the meetings calendar or chronological view. Meetings are displayed in chronological order (or on a calendar layout). Each entry shows at minimum the title, date/time, and type.
Tool: agent-browser
Evidence: Screenshot of the calendar/chronological view with meetings ordered by date.

### VAL-MTG-019: Action Items Tracking — Cross-Meeting View
Navigate to an action items view or dashboard (if available). Open action items from multiple meetings are listed with their meeting reference, owner, due date, and status. Completed items are visually distinguished or filterable.
Tool: agent-browser
Evidence: Screenshot of action items tracking showing items from different meetings with status indicators.

### VAL-MTG-020: Empty State — No Meetings
Ensure no meetings exist (or filter to a state with no results). The meetings list page displays an appropriate empty state message (e.g., "No meetings found" or a CTA to create one).
Tool: agent-browser
Evidence: Screenshot of the empty state on the meetings list page.

---

## Activities

### VAL-ACT-001: Create Activity — All Fields
Navigate to create a new activity. Fill in type (Call), description, associated contact, associated opportunity, and date. Submit. The activity is saved and appears in the relevant timeline.
Tool: agent-browser
Evidence: Screenshot of the filled form and the resulting activity in the timeline.

### VAL-ACT-002: Activity Types Available
Open the activity type selector. Verify all four types are available: Call, Email, Meeting, Note.
Tool: agent-browser
Evidence: Screenshot of the activity type dropdown showing all four options.

### VAL-ACT-003: Activity Timeline on Opportunity Detail Page
Navigate to an opportunity detail page with logged activities. The activity timeline is visible and displays activities in reverse chronological order (newest first). Each activity shows type, description, date, and associated contact.
Tool: agent-browser
Evidence: Screenshot of the opportunity detail page with the activity timeline section showing chronologically ordered entries.

### VAL-ACT-004: Activity Timeline on Account Detail Page
Navigate to an account detail page with associated activities (via contacts or opportunities). The activity timeline is visible and displays activities in reverse chronological order.
Tool: agent-browser
Evidence: Screenshot of the account detail page with the activity timeline section.

### VAL-ACT-005: Activity Timeline on Contact Detail Page
Navigate to a contact detail page with logged activities. The activity timeline is visible showing all activities associated with that contact in reverse chronological order.
Tool: agent-browser
Evidence: Screenshot of the contact detail page with the activity timeline section.

### VAL-ACT-006: Filter Activities by Type
On an activity timeline (opportunity, account, or contact detail page), apply a type filter (e.g., "Email"). Only activities of that type are displayed. Remove the filter and all activities reappear.
Tool: agent-browser
Evidence: Screenshots showing the timeline before filter, with filter applied (reduced set), and after filter removed (full set).

### VAL-ACT-007: Activity Count/Recency Indicators
On the opportunity list or detail page, verify that activity count and/or recency indicators are displayed (e.g., "Last activity: 2 days ago" or "12 activities"). The values reflect the actual logged activities.
Tool: agent-browser
Evidence: Screenshot showing activity count and/or recency indicator on an opportunity or contact record.

### VAL-ACT-008: Automatic Activity Creation on Meeting Log
Create a new meeting associated with an opportunity and contacts. After saving the meeting, navigate to the opportunity's activity timeline. An activity of type "Meeting" has been automatically created referencing the meeting.
Tool: agent-browser
Evidence: Screenshot of the activity timeline showing the auto-created "Meeting" activity after a meeting was logged.

### VAL-ACT-009: Empty State — No Activities
Navigate to an opportunity, account, or contact detail page that has no logged activities. The activity timeline section displays an appropriate empty state message (e.g., "No activities yet").
Tool: agent-browser
Evidence: Screenshot of the empty activity timeline with the empty state message.

### VAL-ACT-010: Activity Chronological Ordering
Log multiple activities with different dates on the same opportunity. The activity timeline displays them in correct reverse chronological order (newest at top).
Tool: agent-browser
Evidence: Screenshot of the timeline with multiple activities showing dates in descending order.

---

## Pipeline Dashboard

### VAL-PIPE-001: Dashboard Page Loads with Key Metrics
Navigate to the pipeline dashboard page. Verify the following metric cards are displayed: total pipeline value, weighted pipeline, pipeline coverage ratio, number of open deals, average deal size, and win rate.
Tool: agent-browser
Evidence: Screenshot of the full dashboard showing all six metric cards with values.

### VAL-PIPE-002: Total Pipeline Value Calculation
On the pipeline dashboard, verify the total pipeline value equals the sum of amounts for all open opportunities. Cross-reference by checking the opportunities list and summing manually.
Tool: agent-browser
Evidence: Screenshot of the total pipeline value metric and a comparison with the opportunities list showing the sum matches.

### VAL-PIPE-003: Weighted Pipeline Calculation
On the pipeline dashboard, verify the weighted pipeline value equals the sum of (amount × stage probability) for all open opportunities. The weighted value should be less than or equal to the total pipeline value.
Tool: agent-browser
Evidence: Screenshot of the weighted pipeline metric with a spot-check calculation against known opportunity data.

### VAL-PIPE-004: Pipeline Coverage Ratio
On the pipeline dashboard, verify the pipeline coverage ratio is displayed and calculated as total pipeline value divided by quota/target (if target is set). The ratio should be a reasonable multiple (e.g., 2x, 3x).
Tool: agent-browser
Evidence: Screenshot of the pipeline coverage ratio metric card.

### VAL-PIPE-005: Number of Open Deals
On the pipeline dashboard, verify the open deals count matches the number of opportunities in non-closed stages visible in the opportunities list.
Tool: agent-browser
Evidence: Screenshot of the open deals metric and a count comparison from the opportunities list.

### VAL-PIPE-006: Average Deal Size
On the pipeline dashboard, verify the average deal size equals total pipeline value divided by number of open deals.
Tool: agent-browser
Evidence: Screenshot of the average deal size metric and manual calculation verification.

### VAL-PIPE-007: Win Rate
On the pipeline dashboard, verify the win rate is displayed as a percentage and represents closed-won deals divided by total closed deals (won + lost).
Tool: agent-browser
Evidence: Screenshot of the win rate metric card.

### VAL-PIPE-008: Pipeline by Stage Bar Chart
On the pipeline dashboard, a bar chart is displayed showing deal count and/or value per pipeline stage. Each stage has a labeled bar. Hovering over a bar shows the exact value/count.
Tool: agent-browser
Evidence: Screenshot of the bar chart with stage labels visible and a hover tooltip showing values.

### VAL-PIPE-009: Stage Velocity — Average Days in Stage
On the pipeline dashboard or a stage velocity section, average days in stage is displayed for each pipeline stage. Values reflect the actual average time deals have spent in each stage.
Tool: agent-browser
Evidence: Screenshot of stage velocity metrics showing average days per stage.

### VAL-PIPE-010: Stage Velocity — Deals Stuck Over Threshold
On the pipeline dashboard, deals that have been in a stage beyond a defined threshold (e.g., 30 days) are flagged or highlighted as "stuck." The count of stuck deals is shown.
Tool: agent-browser
Evidence: Screenshot showing stuck deal indicators or a stuck deals count/list.

### VAL-PIPE-011: Pipeline Aging Analysis — 30/60/90 Days
On the pipeline dashboard, a pipeline aging section or visualization shows deals grouped by age: 0–30 days, 31–60 days, 61–90 days, and 90+ days. Deal counts and/or values are shown per bucket.
Tool: agent-browser
Evidence: Screenshot of the pipeline aging breakdown with counts/values per age bucket.

### VAL-PIPE-012: Deal Size Distribution
On the pipeline dashboard, a visualization (histogram, bar chart, or similar) shows the distribution of deal sizes across defined ranges (e.g., $0–$50K, $50K–$100K, $100K+).
Tool: agent-browser
Evidence: Screenshot of the deal size distribution visualization.

### VAL-PIPE-013: Stage Conversion Funnel
On the pipeline dashboard, a funnel visualization shows the conversion rate between consecutive pipeline stages (e.g., Qualification → Discovery → Proposal → Negotiation → Closed Won). The funnel narrows appropriately based on actual conversion data.
Tool: agent-browser
Evidence: Screenshot of the stage conversion funnel with stage labels and conversion percentages.

### VAL-PIPE-014: Dashboard Updates on Data Changes
Create a new opportunity or move an existing deal to a different stage. Refresh or revisit the pipeline dashboard. The metrics (total pipeline value, open deal count, stage chart) update to reflect the change.
Tool: agent-browser
Evidence: Screenshots of the dashboard before the data change and after, showing updated metric values.

### VAL-PIPE-015: Date Range Filtering on Dashboard
On the pipeline dashboard, apply a date range filter (e.g., current quarter). The metrics recalculate to include only opportunities with close dates within the selected range. Change the date range and confirm metrics update accordingly.
Tool: agent-browser
Evidence: Screenshots of the dashboard with different date range filters applied showing different metric values.

### VAL-PIPE-016: Pipeline Sourcing Breakdown
On the pipeline dashboard, if a sourcing breakdown is available, it displays pipeline value grouped by source (e.g., Inbound, Outbound, Partner, Referral). Values sum to the total pipeline value.
Tool: agent-browser
Evidence: Screenshot of the sourcing breakdown with labeled segments and values.

---

## Forecasting

### VAL-FCST-001: Forecast View Page Loads
Navigate to the forecasting page. A table is displayed showing opportunities grouped by forecast category: Commit, Best Case, Pipeline, Upside, and Omitted. Each category has a section header or grouping.
Tool: agent-browser
Evidence: Screenshot of the forecasting page showing the table with category groupings.

### VAL-FCST-002: Category Totals Displayed
On the forecasting page, each forecast category section shows a subtotal (sum of opportunity amounts in that category). A grand total across all categories is also displayed.
Tool: agent-browser
Evidence: Screenshot showing category subtotals and the grand total row/section.

### VAL-FCST-003: Category Totals Accuracy
On the forecasting page, verify that each category subtotal equals the sum of individual opportunity amounts listed under that category. Verify the grand total equals the sum of all category subtotals.
Tool: agent-browser
Evidence: Screenshot of the forecast table with a manual spot-check calculation confirming totals are correct.

### VAL-FCST-004: Period Selection — Quarterly
On the forecasting page, select a different quarter (e.g., Q2 vs Q1). The table updates to show only opportunities with close dates in the selected quarter. Category totals update accordingly.
Tool: agent-browser
Evidence: Screenshots of the forecast table for two different quarters showing different opportunity sets and totals.

### VAL-FCST-005: Change Forecast Category from Forecast View
On the forecasting page, change an opportunity's forecast category (e.g., move from "Pipeline" to "Best Case") directly from the forecast table using inline controls. The opportunity moves to the new category group and category totals recalculate.
Tool: agent-browser
Evidence: Screenshots showing the opportunity in its original category, the category change action, and the opportunity in its new category with updated totals.

### VAL-FCST-006: Rep Call vs Manager Call Columns
On the forecasting page, if rep call and manager call columns are present, each opportunity row shows both values. The rep can set their own call value. A manager can override with a manager call value that may differ.
Tool: agent-browser
Evidence: Screenshot of the forecast table showing rep call and manager call columns with values.

### VAL-FCST-007: Close Date Filtering
On the forecasting page, apply a close date filter or range. Only opportunities with close dates within that range are displayed. Category totals update to reflect the filtered set.
Tool: agent-browser
Evidence: Screenshot showing the forecast table with close date filter applied and updated category totals.

### VAL-FCST-008: Amount Sorting
On the forecasting page, click the amount column header to sort opportunities by amount (ascending). Click again to sort descending. Opportunities within each category (or globally) reorder accordingly.
Tool: agent-browser
Evidence: Screenshots showing the table sorted by amount ascending and then descending.

### VAL-FCST-009: Forecast Accuracy Tracking
On the forecasting page or a forecast accuracy section, historical forecast accuracy is displayed — comparing previously forecasted amounts to actual closed amounts for past periods. Accuracy is shown as a percentage or variance.
Tool: agent-browser
Evidence: Screenshot of the forecast accuracy display showing predicted vs actual with variance/percentage.

### VAL-FCST-010: Empty State — No Opportunities in Category
On the forecasting page, if a forecast category has no opportunities (e.g., "Omitted" has none), an appropriate empty state is shown within that category section (e.g., "No opportunities in this category" or a dash with $0 total).
Tool: agent-browser
Evidence: Screenshot showing an empty forecast category with the empty state message or zero total.

### VAL-FCST-011: Empty State — No Opportunities at All
Navigate to the forecasting page when no opportunities exist (or filter to a period with none). An overall empty state message is displayed (e.g., "No forecast data for this period").
Tool: agent-browser
Evidence: Screenshot of the forecasting page with the overall empty state.

### VAL-FCST-012: Forecast Table Shows Key Opportunity Fields
On the forecasting page, each opportunity row in the table displays at minimum: opportunity name, account, amount, close date, stage, and forecast category. All values match the opportunity's actual data.
Tool: agent-browser
Evidence: Screenshot of a forecast table row showing all key fields with correct data.
