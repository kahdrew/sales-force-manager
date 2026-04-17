# Validation Contract: Opportunities Area

---

## 1. Opportunity CRUD

### VAL-OPP-001: Create opportunity with required fields only
Navigate to the opportunity creation form. Fill in only the required fields (name, account, amount, close date, stage, owner). Submit the form. A new opportunity record is created and the user is redirected to the opportunity detail page showing the entered data.
Tool: agent-browser
Evidence: Screenshot of the creation form with required fields filled, screenshot of the resulting detail page confirming the record was saved.

### VAL-OPP-002: Create opportunity with all fields populated
Navigate to the opportunity creation form. Fill in every available field: name, account, amount, close date, stage, owner, forecast category, description, source, next step, and any custom fields. Submit the form. The opportunity is created with all field values persisted correctly.
Tool: agent-browser
Evidence: Screenshot of fully-populated creation form, screenshot of detail page showing all field values match input.

### VAL-OPP-003: Attempt to create opportunity with missing required fields
Navigate to the opportunity creation form. Leave one or more required fields blank (e.g., name, amount, close date). Attempt to submit. The form does NOT submit. Inline validation errors are displayed adjacent to each missing required field.
Tool: agent-browser
Evidence: Screenshot showing validation error messages on the form with highlighted required fields.

### VAL-OPP-004: Create opportunity with invalid amount (negative number)
Enter a negative number in the amount field. Attempt to submit. The form rejects the input with a validation error indicating the amount must be a positive number.
Tool: agent-browser
Evidence: Screenshot showing the validation error on the amount field.

### VAL-OPP-005: Create opportunity with invalid amount (non-numeric)
Enter letters or special characters in the amount field. The field either prevents non-numeric input or shows a validation error on submit.
Tool: agent-browser
Evidence: Screenshot showing the field rejecting non-numeric input or displaying a validation error.

### VAL-OPP-006: Create opportunity with close date in the past
Enter a close date that is in the past. Submit the form. The system either allows it with a warning indicator or rejects it with a validation message — the behavior should be consistent and intentional.
Tool: agent-browser
Evidence: Screenshot showing the system's response to a past close date.

### VAL-OPP-007: Edit opportunity — modify single field
Open an existing opportunity detail page. Edit a single field (e.g., amount). Save the change. The updated value persists and is reflected on the detail page. Other fields remain unchanged.
Tool: agent-browser
Evidence: Screenshots before and after the edit showing only the modified field changed.

### VAL-OPP-008: Edit opportunity — modify multiple fields simultaneously
Open an existing opportunity detail page. Edit multiple fields (name, amount, close date, stage). Save all changes. All updated values persist correctly.
Tool: agent-browser
Evidence: Screenshot of the detail page after save showing all updated fields.

### VAL-OPP-009: Edit opportunity — cancel without saving
Open an existing opportunity detail page. Modify one or more fields. Click Cancel or navigate away without saving. Return to the detail page. All fields retain their original values (no changes were persisted).
Tool: agent-browser
Evidence: Screenshots showing modified-but-unsaved state and the original values restored after cancel.

### VAL-OPP-010: Delete opportunity with confirmation
From the opportunity detail page or list view, initiate a delete action. A confirmation dialog appears asking the user to confirm deletion. Confirm the deletion. The opportunity is removed from the list and is no longer accessible via its detail URL.
Tool: agent-browser
Evidence: Screenshot of the confirmation dialog, screenshot of list view without the deleted opportunity, screenshot of 404/redirect when accessing the deleted opportunity's URL.

### VAL-OPP-011: Delete opportunity — cancel deletion
Initiate a delete action. When the confirmation dialog appears, click Cancel. The opportunity remains unchanged and accessible.
Tool: agent-browser
Evidence: Screenshot of the confirmation dialog, screenshot of the opportunity still present after cancel.

### VAL-OPP-012: List view — display all opportunities
Navigate to the opportunities list view. All existing opportunities are displayed in a table/list format with columns for key fields: name, account, stage, amount, close date, owner, forecast category.
Tool: agent-browser
Evidence: Screenshot of the list view showing multiple opportunities with all expected columns.

### VAL-OPP-013: List view — search by opportunity name
In the list view, type an opportunity name (or partial name) into the search bar. The list filters to show only opportunities whose name matches the search query. Clear the search to restore the full list.
Tool: agent-browser
Evidence: Screenshots showing the full list, filtered results matching the search term, and restored list after clearing.

### VAL-OPP-014: List view — search by account name
In the list view, search by account name. The list filters to show only opportunities associated with that account.
Tool: agent-browser
Evidence: Screenshot of filtered list showing only matching account's opportunities.

### VAL-OPP-015: List view — sort by amount ascending
Click the Amount column header to sort ascending. Opportunities are reordered from lowest to highest amount.
Tool: agent-browser
Evidence: Screenshot of list view sorted by amount ascending with sort indicator visible.

### VAL-OPP-016: List view — sort by amount descending
Click the Amount column header again (or toggle direction) to sort descending. Opportunities are reordered from highest to lowest amount.
Tool: agent-browser
Evidence: Screenshot of list view sorted by amount descending with sort indicator visible.

### VAL-OPP-017: List view — sort by close date
Click the Close Date column header. Opportunities are reordered chronologically. Toggle to reverse the order.
Tool: agent-browser
Evidence: Screenshots showing both ascending and descending close date sort.

### VAL-OPP-018: List view — sort by stage
Click the Stage column header. Opportunities are sorted by stage order (Prospect → Discovery → … → Closed Won/Closed Lost), not alphabetically.
Tool: agent-browser
Evidence: Screenshot of list view sorted by stage in pipeline order.

### VAL-OPP-019: List view — sort by owner
Click the Owner column header. Opportunities are sorted alphabetically by owner name.
Tool: agent-browser
Evidence: Screenshot of list view sorted by owner.

### VAL-OPP-020: List view — pagination or infinite scroll
When there are more opportunities than fit on one page, pagination controls are shown (or infinite scroll loads more). Navigate to page 2 (or scroll down). Additional opportunities are displayed.
Tool: agent-browser
Evidence: Screenshot showing pagination controls or additional loaded results.

### VAL-OPP-021: Navigate from list to detail page
Click on an opportunity name in the list view. The user is navigated to that opportunity's detail page. The URL reflects the opportunity's identifier.
Tool: agent-browser
Evidence: Screenshot of the detail page with URL visible, matching the clicked opportunity.

---

## 2. Stage Progression

### VAL-OPP-022: Move opportunity forward one stage
Open an opportunity in the Prospect stage. Advance it to Discovery. The stage field updates to Discovery, the probability updates to 15%, and a stage history entry is recorded with a timestamp.
Tool: agent-browser
Evidence: Screenshot showing stage = Discovery, probability = 15%, and stage history entry.

### VAL-OPP-023: Move opportunity through all stages sequentially
Starting from Prospect, advance an opportunity through every stage: Discovery (15%) → Scoping (30%) → Technical Validation (50%) → Business Case (70%) → Negotiation (90%) → Closed Won (100%). At each stage, verify the probability value updates correctly.
Tool: agent-browser
Evidence: Screenshots at each stage showing the correct stage name and probability percentage.

### VAL-OPP-024: Move opportunity backward one stage
Open an opportunity in the Scoping stage. Move it back to Discovery. The stage updates to Discovery, the probability updates to 15%, and a stage history entry is recorded.
Tool: agent-browser
Evidence: Screenshot showing stage = Discovery, probability = 15%, and stage history entry showing the backward movement.

### VAL-OPP-025: Stage progression updates probability automatically
When a stage is changed (by any method — dropdown, kanban drag, button), the probability field updates to the stage's default percentage without manual intervention.
Tool: agent-browser
Evidence: Screenshot showing probability updated immediately after stage change.

### VAL-OPP-026: Stage history tracks all stage changes
Open an opportunity that has been moved through multiple stages. The stage history section shows a chronological list of all stage transitions with: previous stage, new stage, timestamp, and user who made the change.
Tool: agent-browser
Evidence: Screenshot of the stage history showing multiple entries with complete metadata.

### VAL-OPP-027: Exit criteria validation — stage requires criteria before advancing
Configure exit criteria for a stage (e.g., Scoping requires at least one decision criterion defined). Attempt to advance an opportunity that does not meet exit criteria. The system prevents the advancement and displays which criteria are unmet.
Tool: agent-browser
Evidence: Screenshot showing the blocked stage transition with unmet criteria listed.

### VAL-OPP-028: Exit criteria validation — all criteria met allows advancement
Satisfy all exit criteria for a stage and then attempt to advance. The stage change succeeds without any warnings.
Tool: agent-browser
Evidence: Screenshot showing successful stage advancement after criteria are met.

### VAL-OPP-029: Move to Closed Won
Advance an opportunity to Closed Won. The probability updates to 100%. The opportunity visually indicates it is won (e.g., badge, color, or status indicator). The close date is set to today if not already set.
Tool: agent-browser
Evidence: Screenshot showing Closed Won status, 100% probability, and visual win indicator.

### VAL-OPP-030: Move to Closed Lost
Move an opportunity to Closed Lost. The probability updates to 0%. The system prompts for a loss reason. After providing the reason, the opportunity is marked as lost with a visual indicator.
Tool: agent-browser
Evidence: Screenshot of the loss reason prompt, and the resulting detail page showing Closed Lost, 0% probability, and the loss reason.

### VAL-OPP-031: Stage change via dropdown on detail page
On the opportunity detail page, use a stage dropdown/selector to change the stage. The change is saved and reflected immediately.
Tool: agent-browser
Evidence: Screenshot showing the dropdown interaction and the updated stage.

### VAL-OPP-032: Skip stages (jump multiple stages forward)
Attempt to move an opportunity from Prospect directly to Business Case (skipping 3 stages). The system either allows it (recording the jump in history) or requires sequential progression — behavior should be consistent and intentional.
Tool: agent-browser
Evidence: Screenshot showing the system's response to a multi-stage jump.

---

## 3. MEDDPICC Tab

### VAL-OPP-033: MEDDPICC tab is accessible from opportunity detail
Open an opportunity detail page. Click the MEDDPICC tab. The tab content loads displaying all 8 MEDDPICC components: Metrics, Economic Buyer, Decision Criteria, Decision Process, Paper Process, Implicate Pain, Champion, Competition.
Tool: agent-browser
Evidence: Screenshot of the MEDDPICC tab showing all 8 component sections.

### VAL-OPP-034: MEDDPICC overall completion percentage
The MEDDPICC tab displays an overall completion percentage based on how many of the 8 components have been filled in. With 0 of 8 completed, it shows 0%. With all 8 completed, it shows 100%.
Tool: agent-browser
Evidence: Screenshots showing 0% initially and 100% after completing all components.

### VAL-OPP-035: Metrics — create and edit
In the Metrics section, enter metric details (what will be measured, current value, target value). Save. The metrics are persisted and displayed. Edit the metrics and save again. Updated values are reflected.
Tool: agent-browser
Evidence: Screenshots of creating metrics, the saved state, and after editing.

### VAL-OPP-036: Metrics — scoring
Rate or score the Metrics component (e.g., 1-5 or Red/Yellow/Green). The score is saved and contributes to the overall MEDDPICC completion/score.
Tool: agent-browser
Evidence: Screenshot showing the Metrics score and its effect on overall MEDDPICC score.

### VAL-OPP-037: Economic Buyer — create with name, title, and access level
In the Economic Buyer section, enter: name, title, and access level (e.g., "Direct", "Indirect", "No Access"). Save. All three fields are persisted and displayed correctly.
Tool: agent-browser
Evidence: Screenshot of the Economic Buyer section showing name, title, and access level.

### VAL-OPP-038: Economic Buyer — edit fields
Modify the Economic Buyer's name, title, or access level. Save. The changes are persisted.
Tool: agent-browser
Evidence: Screenshots before and after editing Economic Buyer fields.

### VAL-OPP-039: Economic Buyer — scoring
Score the Economic Buyer component. The score persists and contributes to overall MEDDPICC score.
Tool: agent-browser
Evidence: Screenshot showing Economic Buyer score.

### VAL-OPP-040: Decision Criteria — add single criterion
In the Decision Criteria section, add a criterion with: description, weight (numeric), and rating. Save. The criterion appears in the list.
Tool: agent-browser
Evidence: Screenshot showing the added criterion with description, weight, and rating.

### VAL-OPP-041: Decision Criteria — add multiple criteria
Add 3+ decision criteria. All are displayed in a list with their weights and ratings. The weights can represent relative importance.
Tool: agent-browser
Evidence: Screenshot showing multiple decision criteria with weights and ratings.

### VAL-OPP-042: Decision Criteria — edit a criterion
Edit the description, weight, or rating of an existing decision criterion. Save. The changes are reflected in the list.
Tool: agent-browser
Evidence: Screenshots before and after editing a decision criterion.

### VAL-OPP-043: Decision Criteria — delete a criterion
Delete a decision criterion from the list. It is removed. The remaining criteria are still displayed correctly.
Tool: agent-browser
Evidence: Screenshot showing the list after deleting a criterion, confirming it is gone.

### VAL-OPP-044: Decision Criteria — scoring
Score the Decision Criteria component overall. The score persists and reflects the quality/completeness of criteria defined.
Tool: agent-browser
Evidence: Screenshot showing Decision Criteria score.

### VAL-OPP-045: Decision Process — add steps with owners and timeline
In the Decision Process section, add process steps. Each step includes: step description, owner (person responsible), and target date. Save. All steps are displayed in order.
Tool: agent-browser
Evidence: Screenshot showing decision process steps with owners and timeline dates.

### VAL-OPP-046: Decision Process — edit a step
Modify a step's description, owner, or timeline. Save. Changes are reflected.
Tool: agent-browser
Evidence: Screenshots before and after editing a decision process step.

### VAL-OPP-047: Decision Process — delete a step
Remove a step from the decision process. It is removed and remaining steps reorder correctly.
Tool: agent-browser
Evidence: Screenshot of the decision process after step deletion.

### VAL-OPP-048: Decision Process — scoring
Score the Decision Process component. The score persists.
Tool: agent-browser
Evidence: Screenshot showing Decision Process score.

### VAL-OPP-049: Paper Process — set legal, procurement, and security flags
In the Paper Process section, toggle or set flags for: legal review required, procurement review required, security review required. Save. The flags persist and display their correct state.
Tool: agent-browser
Evidence: Screenshot showing all three flags in their set states.

### VAL-OPP-050: Paper Process — edit flags
Toggle flags on and off. Save after each change. The updated states persist correctly.
Tool: agent-browser
Evidence: Screenshots showing flags toggled and persisted.

### VAL-OPP-051: Paper Process — scoring
Score the Paper Process component. The score persists.
Tool: agent-browser
Evidence: Screenshot showing Paper Process score.

### VAL-OPP-052: Implicate Pain — set identified pain, source, and quantified flag
In the Implicate Pain section, enter: identified pain description, pain source, and whether the pain is quantified (yes/no or numeric value). Save. All values persist.
Tool: agent-browser
Evidence: Screenshot showing Implicate Pain section with all fields populated.

### VAL-OPP-053: Implicate Pain — edit fields
Modify any Implicate Pain field. Save. Changes persist.
Tool: agent-browser
Evidence: Screenshots before and after editing Implicate Pain.

### VAL-OPP-054: Implicate Pain — scoring
Score the Implicate Pain component. The score persists.
Tool: agent-browser
Evidence: Screenshot showing Implicate Pain score.

### VAL-OPP-055: Champion — set name, title, and strength
In the Champion section, enter: champion name, title, and strength level (e.g., Strong/Medium/Weak or numeric). Save. All values persist.
Tool: agent-browser
Evidence: Screenshot showing Champion section with name, title, and strength.

### VAL-OPP-056: Champion — edit fields
Modify champion name, title, or strength. Save. Changes persist.
Tool: agent-browser
Evidence: Screenshots before and after editing Champion.

### VAL-OPP-057: Champion — scoring
Score the Champion component. The score persists.
Tool: agent-browser
Evidence: Screenshot showing Champion score.

### VAL-OPP-058: Competition — add competitor
In the Competition section, add a competitor entry with: competitor name and competitive position (e.g., "Ahead", "Behind", "Even"). Save. The entry appears in the list.
Tool: agent-browser
Evidence: Screenshot showing the added competitor with name and position.

### VAL-OPP-059: Competition — add multiple competitors
Add 2+ competitors. All are displayed in a list with their positions.
Tool: agent-browser
Evidence: Screenshot showing multiple competitors listed.

### VAL-OPP-060: Competition — edit a competitor
Edit a competitor's name or position. Save. Changes persist.
Tool: agent-browser
Evidence: Screenshots before and after editing a competitor.

### VAL-OPP-061: Competition — delete a competitor
Delete a competitor from the list. It is removed. Remaining entries display correctly.
Tool: agent-browser
Evidence: Screenshot of the competition list after deletion.

### VAL-OPP-062: Competition — scoring
Score the Competition component. The score persists.
Tool: agent-browser
Evidence: Screenshot showing Competition score.

### VAL-OPP-063: MEDDPICC completion updates on each component change
As components are filled out or scored, the overall MEDDPICC completion percentage updates in real-time (or on save). Filling a component from empty to populated increases the percentage.
Tool: agent-browser
Evidence: Screenshots showing the completion percentage change after filling in a component.

### VAL-OPP-064: MEDDPICC scores persist across page navigation
Fill out MEDDPICC data. Navigate away from the opportunity. Return to the MEDDPICC tab. All scores and data are still present.
Tool: agent-browser
Evidence: Screenshots of MEDDPICC data before navigating away and after returning.

---

## 4. CoTM (Command of the Message) Tab

### VAL-OPP-065: CoTM tab is accessible from opportunity detail
Open an opportunity detail page. Click the CoTM tab. The tab content loads displaying sections for: Required Capabilities, Positive Business Outcomes, Negative Consequences, Metrics/Measures, Before Scenario, After Scenario, Discovery Questions.
Tool: agent-browser
Evidence: Screenshot of the CoTM tab showing all sections.

### VAL-OPP-066: Required Capabilities — add a capability with differentiation
In the Required Capabilities section, add a capability with a differentiation level: Unique, Advantage, or Parity. Save. The capability appears in the list with its differentiation tag.
Tool: agent-browser
Evidence: Screenshot showing the added capability with its differentiation level.

### VAL-OPP-067: Required Capabilities — add multiple capabilities
Add 3+ capabilities with different differentiation levels (at least one of each: Unique, Advantage, Parity). All are listed with correct differentiation labels.
Tool: agent-browser
Evidence: Screenshot showing multiple capabilities with varied differentiation levels.

### VAL-OPP-068: Required Capabilities — edit a capability
Modify the capability text or change its differentiation level. Save. Changes persist.
Tool: agent-browser
Evidence: Screenshots before and after editing a capability.

### VAL-OPP-069: Required Capabilities — delete a capability
Delete a capability from the list. It is removed. Remaining capabilities display correctly.
Tool: agent-browser
Evidence: Screenshot of the capabilities list after deletion.

### VAL-OPP-070: Positive Business Outcomes (PBO) — add an outcome
Add a PBO with: outcome description, metric, target value, and timeframe. Save. The PBO appears in the list with all four fields visible.
Tool: agent-browser
Evidence: Screenshot showing the added PBO with outcome, metric, target, and timeframe.

### VAL-OPP-071: Positive Business Outcomes — add multiple PBOs
Add 3+ PBOs. All are listed with their complete data.
Tool: agent-browser
Evidence: Screenshot showing multiple PBOs listed.

### VAL-OPP-072: Positive Business Outcomes — edit a PBO
Modify any field of an existing PBO (outcome, metric, target, or timeframe). Save. Changes persist.
Tool: agent-browser
Evidence: Screenshots before and after editing a PBO.

### VAL-OPP-073: Positive Business Outcomes — delete a PBO
Delete a PBO. It is removed from the list. Remaining PBOs are intact.
Tool: agent-browser
Evidence: Screenshot of the PBO list after deletion.

### VAL-OPP-074: Negative Consequences (NC) — add a consequence
Add a Negative Consequence with: description, impact area, and estimated cost. Save. The NC appears in the list with all fields.
Tool: agent-browser
Evidence: Screenshot showing the added NC with description, impact, and cost.

### VAL-OPP-075: Negative Consequences — add multiple NCs
Add 2+ NCs. All are displayed correctly.
Tool: agent-browser
Evidence: Screenshot showing multiple NCs listed.

### VAL-OPP-076: Negative Consequences — edit an NC
Modify any field of an existing NC. Save. Changes persist.
Tool: agent-browser
Evidence: Screenshots before and after editing an NC.

### VAL-OPP-077: Negative Consequences — delete an NC
Delete an NC. It is removed. Remaining entries are intact.
Tool: agent-browser
Evidence: Screenshot of NC list after deletion.

### VAL-OPP-078: Metrics/Measures — set before and after values
In the Metrics/Measures section, enter before values and after values for a metric. Save. Both before and after values are displayed, showing the delta/improvement.
Tool: agent-browser
Evidence: Screenshot showing Metrics/Measures with before and after values.

### VAL-OPP-079: Metrics/Measures — add multiple metrics
Add 2+ metric/measure entries, each with before and after values. All are listed.
Tool: agent-browser
Evidence: Screenshot showing multiple metrics with before/after values.

### VAL-OPP-080: Metrics/Measures — edit a metric
Modify the before or after value of an existing metric. Save. Changes persist.
Tool: agent-browser
Evidence: Screenshots before and after editing a metric.

### VAL-OPP-081: Metrics/Measures — delete a metric
Delete a metric entry. It is removed. Remaining metrics are intact.
Tool: agent-browser
Evidence: Screenshot of metrics list after deletion.

### VAL-OPP-082: Before Scenario — create and edit
In the Before Scenario section, enter a text description of the customer's current state/pain. Save. The text persists. Edit the text and save again. Updated text is reflected.
Tool: agent-browser
Evidence: Screenshots of creating and editing the Before Scenario text.

### VAL-OPP-083: After Scenario — create and edit
In the After Scenario section, enter a text description of the desired future state. Save. The text persists. Edit and save again. Updated text is reflected.
Tool: agent-browser
Evidence: Screenshots of creating and editing the After Scenario text.

### VAL-OPP-084: Discovery Questions — add a question
In the Discovery Questions section, add a discovery question. Save. The question appears in the list.
Tool: agent-browser
Evidence: Screenshot showing the added discovery question.

### VAL-OPP-085: Discovery Questions — add multiple questions
Add 3+ discovery questions. All are listed in order.
Tool: agent-browser
Evidence: Screenshot showing multiple discovery questions.

### VAL-OPP-086: Discovery Questions — edit a question
Modify an existing discovery question. Save. Changes persist.
Tool: agent-browser
Evidence: Screenshots before and after editing a discovery question.

### VAL-OPP-087: Discovery Questions — delete a question
Delete a discovery question. It is removed. Remaining questions are intact.
Tool: agent-browser
Evidence: Screenshot of questions list after deletion.

### VAL-OPP-088: Discovery Questions — reorder questions
Drag or reorder discovery questions. Save. The new order persists across page refreshes.
Tool: agent-browser
Evidence: Screenshots showing the reordered questions before and after refresh.

### VAL-OPP-089: CoTM data persists across tab switches
Fill out CoTM data (capabilities, PBOs, NCs, etc.). Switch to another tab (e.g., MEDDPICC). Switch back to CoTM. All data is still present and unchanged.
Tool: agent-browser
Evidence: Screenshots of CoTM data before tab switch and after returning.

---

## 5. Kanban Board

### VAL-OPP-090: Kanban board displays all stages as columns
Navigate to the Kanban board view. Columns are displayed for each stage: Prospect, Discovery, Scoping, Technical Validation, Business Case, Negotiation, Closed Won, Closed Lost. Columns are in pipeline order.
Tool: agent-browser
Evidence: Screenshot of the Kanban board showing all stage columns in order.

### VAL-OPP-091: Kanban board shows opportunity cards in correct columns
Opportunities appear as cards in the column matching their current stage. Each card shows key info: opportunity name, account, amount, close date.
Tool: agent-browser
Evidence: Screenshot of the Kanban board with cards in their correct stage columns.

### VAL-OPP-092: Kanban card displays key deal information
Each deal card on the Kanban board shows at minimum: opportunity name, account name, deal amount, and close date. Optionally: owner, forecast category, MEDDPICC score.
Tool: agent-browser
Evidence: Screenshot of a deal card with all visible fields annotated.

### VAL-OPP-093: Drag-and-drop opportunity between adjacent stages
Drag an opportunity card from the Prospect column to the Discovery column. The card moves to the Discovery column. The opportunity's stage is updated to Discovery and probability updates to 15%.
Tool: agent-browser
Evidence: Screenshots before and after drag showing the card in its new column; detail page confirming stage = Discovery.

### VAL-OPP-094: Drag-and-drop opportunity across multiple stages
Drag an opportunity card from Prospect directly to Technical Validation. The card moves (or the system prevents it if sequential progression is enforced). If allowed, stage and probability update correctly.
Tool: agent-browser
Evidence: Screenshot showing the result of the multi-stage drag operation.

### VAL-OPP-095: Drag-and-drop opportunity backward
Drag an opportunity card from Business Case back to Scoping. The card moves to Scoping. The stage updates and probability changes to 30%.
Tool: agent-browser
Evidence: Screenshots showing the backward drag result and updated probability.

### VAL-OPP-096: Drag-and-drop to Closed Won
Drag an opportunity to the Closed Won column. The card moves. The stage and probability (100%) update. Any required close-out fields are prompted.
Tool: agent-browser
Evidence: Screenshot of the card in Closed Won column and detail page showing 100% probability.

### VAL-OPP-097: Drag-and-drop to Closed Lost
Drag an opportunity to the Closed Lost column. The card moves. A loss reason prompt appears. After providing the reason, the stage updates and probability = 0%.
Tool: agent-browser
Evidence: Screenshot of the loss reason prompt and the resulting card in Closed Lost column.

### VAL-OPP-098: Click-to-move as alternative to drag-and-drop
If the UI supports click-to-move (e.g., a "Move to…" button or context menu on the card), use it to move an opportunity to a different stage. The stage updates the same as drag-and-drop.
Tool: agent-browser
Evidence: Screenshot showing the click-to-move UI and the resulting stage change.

### VAL-OPP-099: Kanban board column counts
Each column header shows the count of opportunities in that stage. Moving a card updates the counts in both the source and destination columns.
Tool: agent-browser
Evidence: Screenshots showing column counts before and after moving a card.

### VAL-OPP-100: Kanban board column totals (amount)
Each column header shows the total deal amount for opportunities in that stage. Moving a card updates the totals in both columns.
Tool: agent-browser
Evidence: Screenshots showing column totals before and after moving a card.

### VAL-OPP-101: Click card on Kanban to open detail page
Click on an opportunity card on the Kanban board. The user is navigated to that opportunity's detail page (or a detail panel slides open).
Tool: agent-browser
Evidence: Screenshot of the detail page/panel opened from the Kanban card.

### VAL-OPP-102: Kanban board reflects real-time data
After editing an opportunity's stage via the detail page, return to the Kanban board. The card appears in the updated column.
Tool: agent-browser
Evidence: Screenshots showing the card in its new column after a detail-page stage change.

---

## 6. Forecasting

### VAL-OPP-103: Set forecast category — Commit
Open an opportunity detail page. Set the forecast category to "Commit". Save. The forecast category displays as "Commit" on the detail page and in list/kanban views.
Tool: agent-browser
Evidence: Screenshot showing forecast category = Commit on detail page and list view.

### VAL-OPP-104: Set forecast category — Best Case
Set forecast category to "Best Case". Save. It persists and displays correctly.
Tool: agent-browser
Evidence: Screenshot showing forecast category = Best Case.

### VAL-OPP-105: Set forecast category — Pipeline
Set forecast category to "Pipeline". Save. It persists and displays correctly.
Tool: agent-browser
Evidence: Screenshot showing forecast category = Pipeline.

### VAL-OPP-106: Set forecast category — Upside
Set forecast category to "Upside". Save. It persists and displays correctly.
Tool: agent-browser
Evidence: Screenshot showing forecast category = Upside.

### VAL-OPP-107: Set forecast category — Omitted
Set forecast category to "Omitted". Save. It persists. Opportunities categorized as Omitted are excluded from pipeline totals/forecasting views.
Tool: agent-browser
Evidence: Screenshot showing forecast category = Omitted and its exclusion from pipeline totals.

### VAL-OPP-108: Change forecast category
Change an opportunity's forecast category from Pipeline to Commit. Save. The updated category persists and is reflected in all views.
Tool: agent-browser
Evidence: Screenshots before and after the forecast category change across detail and list views.

### VAL-OPP-109: Forecast amount matches opportunity amount
Verify the forecast amount for an opportunity equals the deal amount. If weighted amount is shown, verify it equals amount × probability.
Tool: agent-browser
Evidence: Screenshot showing opportunity amount, probability, and weighted amount calculation.

### VAL-OPP-110: Forecast close date editable
Edit the close date on an opportunity. Save. The new close date is reflected in the forecasting view.
Tool: agent-browser
Evidence: Screenshot showing updated close date in both detail and forecast views.

### VAL-OPP-111: Closed Won opportunities auto-set to Commit
When an opportunity is moved to Closed Won, verify the forecast category automatically changes to Commit (or equivalent) if not already.
Tool: agent-browser
Evidence: Screenshot showing forecast category after Closed Won transition.

### VAL-OPP-112: Closed Lost opportunities auto-set to Omitted
When an opportunity is moved to Closed Lost, verify the forecast category automatically changes to Omitted and the opportunity is excluded from active pipeline totals.
Tool: agent-browser
Evidence: Screenshot showing forecast category = Omitted after Closed Lost transition.

---

## 7. Filters

### VAL-OPP-113: Filter by stage — single stage
In the list view, apply a filter for stage = "Discovery". Only opportunities in the Discovery stage are shown.
Tool: agent-browser
Evidence: Screenshot of filtered list showing only Discovery-stage opportunities.

### VAL-OPP-114: Filter by stage — multiple stages
Apply a filter for stages "Discovery" AND "Scoping". Only opportunities in those two stages are shown.
Tool: agent-browser
Evidence: Screenshot of filtered list showing only Discovery and Scoping opportunities.

### VAL-OPP-115: Filter by forecast category
Apply a filter for forecast category = "Commit". Only opportunities with Commit forecast category are shown.
Tool: agent-browser
Evidence: Screenshot of filtered list showing only Commit-category opportunities.

### VAL-OPP-116: Filter by amount range — minimum only
Apply a filter for amount >= $100,000. Only opportunities at or above $100K are shown.
Tool: agent-browser
Evidence: Screenshot of filtered list showing only opportunities >= $100K.

### VAL-OPP-117: Filter by amount range — maximum only
Apply a filter for amount <= $50,000. Only opportunities at or below $50K are shown.
Tool: agent-browser
Evidence: Screenshot of filtered list showing only opportunities <= $50K.

### VAL-OPP-118: Filter by amount range — min and max
Apply a filter for amount between $50,000 and $200,000. Only opportunities within that range are shown.
Tool: agent-browser
Evidence: Screenshot of filtered list showing only opportunities within the $50K–$200K range.

### VAL-OPP-119: Filter by owner
Apply a filter for owner = a specific user. Only that user's opportunities are shown.
Tool: agent-browser
Evidence: Screenshot of filtered list showing only the selected owner's opportunities.

### VAL-OPP-120: Filter by close date range
Apply a filter for close date between two dates (e.g., this quarter). Only opportunities with close dates in that range are shown.
Tool: agent-browser
Evidence: Screenshot of filtered list showing only opportunities within the close date range.

### VAL-OPP-121: Combine multiple filters
Apply filters simultaneously: stage = "Technical Validation", forecast category = "Best Case", amount >= $50,000, close date within this quarter. Only opportunities matching ALL criteria are shown.
Tool: agent-browser
Evidence: Screenshot showing combined filter controls and the narrowed result set.

### VAL-OPP-122: Clear all filters
After applying multiple filters, click "Clear All" or remove all filters. The full unfiltered list is restored.
Tool: agent-browser
Evidence: Screenshot of the restored full list after clearing filters.

### VAL-OPP-123: Clear individual filter
With multiple filters applied, remove one filter while keeping others. The list updates to reflect the remaining filters.
Tool: agent-browser
Evidence: Screenshot showing one filter removed and the list updated accordingly.

### VAL-OPP-124: Filters apply to Kanban board
Apply a filter (e.g., owner = specific user) on the Kanban board. Only matching opportunities are shown as cards. Column counts and totals update to reflect filtered data.
Tool: agent-browser
Evidence: Screenshot of the filtered Kanban board with updated counts/totals.

### VAL-OPP-125: Filter with no results
Apply a filter combination that matches no opportunities. An empty state message is displayed (e.g., "No opportunities match your filters"). No error occurs.
Tool: agent-browser
Evidence: Screenshot showing the empty state message with active filters.

### VAL-OPP-126: Filter state persists across view switches
Apply filters in list view, then switch to Kanban view (or vice versa). The filters remain applied.
Tool: agent-browser
Evidence: Screenshots showing filters active in both list and Kanban views.

---

## 8. Edge Cases

### VAL-OPP-127: Move to Closed Lost — loss reason required
Move an opportunity to Closed Lost without providing a loss reason. The system requires a loss reason before completing the stage change.
Tool: agent-browser
Evidence: Screenshot showing the loss reason prompt/requirement blocking the stage change.

### VAL-OPP-128: Move to Closed Lost — loss reason saved
Move an opportunity to Closed Lost and provide a loss reason. The reason is saved and displayed on the opportunity detail page.
Tool: agent-browser
Evidence: Screenshot of the Closed Lost opportunity showing the loss reason.

### VAL-OPP-129: Reopen a Closed Won opportunity
Open an opportunity that is Closed Won. Change its stage back to an active stage (e.g., Negotiation). The opportunity becomes active again with the appropriate probability. Stage history records the reopen.
Tool: agent-browser
Evidence: Screenshot showing the reopened opportunity with active stage, updated probability, and stage history entry.

### VAL-OPP-130: Reopen a Closed Lost opportunity
Open an opportunity that is Closed Lost. Change its stage back to an active stage. The opportunity becomes active again with the appropriate probability. Stage history records the reopen.
Tool: agent-browser
Evidence: Screenshot showing the reopened opportunity with active stage, updated probability, and stage history entry.

### VAL-OPP-131: Large number of opportunities — list view performance
With 100+ opportunities in the system, load the list view. The page loads within a reasonable time (< 3 seconds). Pagination or virtual scrolling handles the volume.
Tool: agent-browser
Evidence: Screenshot of the list view with 100+ opportunities and noted load time.

### VAL-OPP-132: Large number of opportunities — Kanban board performance
With 100+ opportunities across various stages, load the Kanban board. The board renders within a reasonable time (< 5 seconds). Cards are scrollable within columns.
Tool: agent-browser
Evidence: Screenshot of the Kanban board with many cards and noted load time.

### VAL-OPP-133: Empty state — no opportunities exist
When no opportunities exist in the system, the list view shows an empty state with a clear call-to-action to create the first opportunity (e.g., "No opportunities yet. Create one.").
Tool: agent-browser
Evidence: Screenshot of the empty state with the CTA.

### VAL-OPP-134: Empty state — Kanban board with no opportunities
When no opportunities exist, the Kanban board shows empty columns with stage headers still visible and possibly a prompt to create an opportunity.
Tool: agent-browser
Evidence: Screenshot of the empty Kanban board.

### VAL-OPP-135: Opportunity with $0 amount
Create an opportunity with amount = $0. The system either allows it (useful for tracking non-revenue deals) or rejects it with a validation error. Behavior should be intentional.
Tool: agent-browser
Evidence: Screenshot showing the system's response to a $0 amount.

### VAL-OPP-136: Opportunity with very large amount
Create an opportunity with an extremely large amount (e.g., $999,999,999). The amount is stored and displayed correctly without overflow or formatting issues.
Tool: agent-browser
Evidence: Screenshot showing the large amount displayed correctly.

### VAL-OPP-137: Opportunity name with special characters
Create an opportunity with special characters in the name (e.g., "Acme & Co. — Deal #42 (Phase 2)"). The name is stored and displayed correctly without encoding issues.
Tool: agent-browser
Evidence: Screenshot showing the opportunity name with special characters displayed correctly.

### VAL-OPP-138: Opportunity name with maximum length
Create an opportunity with a very long name (e.g., 200+ characters). The system either accepts it (with proper truncation in list/kanban views) or enforces a maximum length with a validation error.
Tool: agent-browser
Evidence: Screenshot showing the system's handling of the long name.

### VAL-OPP-139: Duplicate opportunity names allowed
Create two opportunities with the same name. Both are created successfully and distinguishable (by ID, account, or other fields).
Tool: agent-browser
Evidence: Screenshot of the list view showing both identically-named opportunities.

### VAL-OPP-140: Concurrent editing — optimistic locking
Open the same opportunity in two browser tabs. Edit a field in Tab 1 and save. Edit a different field in Tab 2 and save. The system either merges non-conflicting changes or shows a conflict/stale data warning.
Tool: agent-browser
Evidence: Screenshots from both tabs showing the system's conflict handling behavior.

### VAL-OPP-141: Browser back button from detail page
Navigate from list view to an opportunity detail page. Click the browser back button. The user returns to the list view at the same scroll position / with the same filters applied.
Tool: agent-browser
Evidence: Screenshot of the list view after using the back button, confirming state preservation.

### VAL-OPP-142: Direct URL access to opportunity detail
Navigate directly to an opportunity detail URL (e.g., /opportunities/{id}). The detail page loads correctly with all data. If the ID does not exist, a 404 or "not found" page is shown.
Tool: agent-browser
Evidence: Screenshots of a valid detail page via direct URL and the 404 page for an invalid ID.

### VAL-OPP-143: Refresh page on opportunity detail
On an opportunity detail page, refresh the browser. The page reloads and all data is still present and correct.
Tool: agent-browser
Evidence: Screenshot of the detail page after browser refresh showing all data intact.

### VAL-OPP-144: Opportunity with close date far in the future
Create an opportunity with a close date 2+ years in the future. The date is stored and displayed correctly.
Tool: agent-browser
Evidence: Screenshot showing the far-future close date displayed correctly.

### VAL-OPP-145: Delete opportunity from Kanban board
If the Kanban board supports deleting an opportunity (via right-click menu, context menu, or card action), delete an opportunity. It is removed from the board and the database.
Tool: agent-browser
Evidence: Screenshot of the Kanban board after deleting a card, confirming it is gone.

### VAL-OPP-146: Rapid stage transitions
Quickly change an opportunity's stage multiple times in succession (e.g., Prospect → Discovery → Scoping within seconds). All transitions are recorded in the stage history and the final stage is correct.
Tool: agent-browser
Evidence: Screenshot of the stage history showing all rapid transitions recorded.

---

## 9. Detail Page Navigation

### VAL-OPP-147: Overview tab accessible and shows summary
On the opportunity detail page, the Overview tab is selected by default (or is accessible). It displays a summary of the deal: name, account, stage, amount, close date, owner, probability, forecast category, description, next step.
Tool: agent-browser
Evidence: Screenshot of the Overview tab showing all summary fields.

### VAL-OPP-148: MEDDPICC tab accessible from detail page
Click the MEDDPICC tab on the detail page. The tab loads and displays all 8 MEDDPICC components with their current data.
Tool: agent-browser
Evidence: Screenshot of the MEDDPICC tab loaded from the detail page.

### VAL-OPP-149: CoTM tab accessible from detail page
Click the CoTM tab on the detail page. The tab loads and displays all CoTM sections with their current data.
Tool: agent-browser
Evidence: Screenshot of the CoTM tab loaded from the detail page.

### VAL-OPP-150: Activities tab accessible from detail page
Click the Activities tab on the detail page. The tab loads and displays activity history (calls, emails, meetings, notes) associated with the opportunity.
Tool: agent-browser
Evidence: Screenshot of the Activities tab loaded from the detail page.

### VAL-OPP-151: Action Plan tab accessible from detail page
Click the Action Plan tab on the detail page. The tab loads and displays the action plan (tasks, milestones, mutual close plan) for the opportunity.
Tool: agent-browser
Evidence: Screenshot of the Action Plan tab loaded from the detail page.

### VAL-OPP-152: Tab switch preserves data — Overview to MEDDPICC and back
On the detail page, view data on the Overview tab. Switch to MEDDPICC tab. Switch back to Overview. All Overview data is unchanged.
Tool: agent-browser
Evidence: Screenshots of Overview data before and after the tab switch.

### VAL-OPP-153: Tab switch preserves data — MEDDPICC to CoTM and back
View MEDDPICC data. Switch to CoTM tab. Switch back to MEDDPICC. All MEDDPICC data is unchanged.
Tool: agent-browser
Evidence: Screenshots of MEDDPICC data before and after the tab switch.

### VAL-OPP-154: Tab switch preserves data — CoTM to Activities and back
View CoTM data. Switch to Activities tab. Switch back to CoTM. All CoTM data is unchanged.
Tool: agent-browser
Evidence: Screenshots of CoTM data before and after the tab switch.

### VAL-OPP-155: Tab switch preserves unsaved edits (or warns about data loss)
Begin editing data on one tab (e.g., MEDDPICC). Without saving, switch to another tab. The system either preserves the unsaved edits when switching back OR prompts the user to save/discard before switching.
Tool: agent-browser
Evidence: Screenshot showing either the preserved unsaved edits or the save/discard prompt.

### VAL-OPP-156: All tabs load without errors
Navigate through each tab (Overview, MEDDPICC, CoTM, Activities, Action Plan) on the detail page. None of the tabs produce JavaScript errors, blank screens, or loading spinners that never resolve.
Tool: agent-browser
Evidence: Screenshots of each tab loaded successfully without errors.

### VAL-OPP-157: Active tab indicator is visible
When a tab is selected, it is visually distinguished (e.g., underline, bold, background color) from inactive tabs. The indicator moves when switching tabs.
Tool: agent-browser
Evidence: Screenshots showing the active tab indicator on different tabs.

### VAL-OPP-158: Deep link to specific tab
Navigate directly to a URL that targets a specific tab (e.g., /opportunities/{id}?tab=meddpicc or /opportunities/{id}/meddpicc). The correct tab is selected and displayed on page load.
Tool: agent-browser
Evidence: Screenshot showing the correct tab loaded via deep link URL.

### VAL-OPP-159: Keyboard navigation between tabs
Use keyboard navigation (arrow keys or Tab key) to move between tabs. The focus indicator moves and pressing Enter/Space selects the focused tab.
Tool: agent-browser
Evidence: Screenshot or recording showing keyboard-based tab navigation working correctly.

### VAL-OPP-160: Tab content scrolls independently
If a tab's content is taller than the viewport, the tab content area scrolls independently. The tab navigation bar remains fixed/visible while scrolling through tab content.
Tool: agent-browser
Evidence: Screenshot showing tab content scrolled with tab bar still visible at the top.

---

## 10. Cross-Cutting Concerns

### VAL-OPP-161: Opportunity creation reflects in all views simultaneously
Create a new opportunity. Without refreshing, navigate to: list view (opportunity appears), Kanban board (card appears in correct column). The new opportunity is immediately visible in all views.
Tool: agent-browser
Evidence: Screenshots of the new opportunity visible in list view and Kanban board.

### VAL-OPP-162: Opportunity deletion removes from all views
Delete an opportunity. Without refreshing, verify it is gone from: list view, Kanban board, and any detail page URL returns 404.
Tool: agent-browser
Evidence: Screenshots confirming the opportunity is absent from all views.

### VAL-OPP-163: Stage change on detail page reflects in Kanban
Change an opportunity's stage on the detail page. Navigate to the Kanban board. The card appears in the new stage's column.
Tool: agent-browser
Evidence: Screenshots showing the stage change on detail page and the card's new position on Kanban.

### VAL-OPP-164: Amount edit on detail page reflects in list and Kanban
Edit an opportunity's amount on the detail page. Navigate to list view and Kanban board. The updated amount is reflected in both views.
Tool: agent-browser
Evidence: Screenshots showing the updated amount across detail, list, and Kanban views.

### VAL-OPP-165: Forecast category change reflects in filtered views
Change an opportunity's forecast category. Navigate to a view filtered by the new category. The opportunity appears in the filtered results.
Tool: agent-browser
Evidence: Screenshot showing the opportunity in the newly-filtered results.

### VAL-OPP-166: URL routing for opportunities area
Verify the URL structure: /opportunities for list view, /opportunities/kanban (or equivalent) for Kanban, /opportunities/{id} for detail page. All URLs are bookmarkable and shareable.
Tool: agent-browser
Evidence: Screenshots of each view with the URL bar visible.

### VAL-OPP-167: Loading states during data fetch
When loading the opportunities list, Kanban board, or detail page, a loading indicator (spinner, skeleton, or progress bar) is shown while data is being fetched. The indicator disappears when data loads.
Tool: agent-browser
Evidence: Screenshot showing the loading state before data appears.

### VAL-OPP-168: Error handling — API failure on list load
Simulate or trigger an API failure when loading the opportunities list. An error message is displayed to the user (not a blank screen or unhandled exception).
Tool: agent-browser
Evidence: Screenshot showing the error message displayed to the user.

### VAL-OPP-169: Error handling — API failure on save
Simulate or trigger an API failure when saving an opportunity edit. An error message is displayed. The unsaved data is not lost (user can retry).
Tool: agent-browser
Evidence: Screenshot showing the error message and the preserved form data.

### VAL-OPP-170: Responsive layout — list view on tablet
Resize the browser to tablet width (~768px). The list view remains usable — either adapting its layout or showing a horizontal scrollbar for the table.
Tool: agent-browser
Evidence: Screenshot of the list view at tablet width.

### VAL-OPP-171: Responsive layout — Kanban board on tablet
Resize the browser to tablet width. The Kanban board remains usable — columns may scroll horizontally.
Tool: agent-browser
Evidence: Screenshot of the Kanban board at tablet width.

### VAL-OPP-172: Responsive layout — detail page on mobile
Resize the browser to mobile width (~375px). The detail page tabs stack vertically or become a dropdown. All content is accessible.
Tool: agent-browser
Evidence: Screenshot of the detail page at mobile width showing accessible tabs and content.
