# Validation Contract — Foundation + Accounts + Contacts

---

## Foundation

### VAL-FOUND-001: App Shell Renders with Sidebar Navigation
When the application loads at the root URL, the app shell renders with a persistent sidebar navigation panel on the left side containing labeled links for all primary sections.
Tool: agent-browser
Evidence: Screenshot of the full app shell showing sidebar with all navigation links visible.

### VAL-FOUND-002: Dashboard Navigation Link Routes Correctly
Clicking the "Dashboard" link in the sidebar navigates to the Dashboard page and the URL updates to the dashboard route. The Dashboard page content renders without errors.
Tool: agent-browser
Evidence: Screenshot showing Dashboard page content and URL bar reflecting the correct route.

### VAL-FOUND-003: Accounts Navigation Link Routes Correctly
Clicking the "Accounts" link in the sidebar navigates to the Accounts list page and the URL updates to the accounts route. The Accounts page content renders without errors.
Tool: agent-browser
Evidence: Screenshot showing Accounts page content and URL bar reflecting the correct route.

### VAL-FOUND-004: Contacts Navigation Link Routes Correctly
Clicking the "Contacts" link in the sidebar navigates to the Contacts list page and the URL updates to the contacts route. The Contacts page content renders without errors.
Tool: agent-browser
Evidence: Screenshot showing Contacts page content and URL bar reflecting the correct route.

### VAL-FOUND-005: Opportunities Navigation Link Routes Correctly
Clicking the "Opportunities" link in the sidebar navigates to the Opportunities page and the URL updates to the opportunities route. The Opportunities page content renders without errors.
Tool: agent-browser
Evidence: Screenshot showing Opportunities page content and URL bar reflecting the correct route.

### VAL-FOUND-006: Meetings Navigation Link Routes Correctly
Clicking the "Meetings" link in the sidebar navigates to the Meetings page and the URL updates to the meetings route. The Meetings page content renders without errors.
Tool: agent-browser
Evidence: Screenshot showing Meetings page content and URL bar reflecting the correct route.

### VAL-FOUND-007: Pipeline Navigation Link Routes Correctly
Clicking the "Pipeline" link in the sidebar navigates to the Pipeline page and the URL updates to the pipeline route. The Pipeline page content renders without errors.
Tool: agent-browser
Evidence: Screenshot showing Pipeline page content and URL bar reflecting the correct route.

### VAL-FOUND-008: Forecasting Navigation Link Routes Correctly
Clicking the "Forecasting" link in the sidebar navigates to the Forecasting page and the URL updates to the forecasting route. The Forecasting page content renders without errors.
Tool: agent-browser
Evidence: Screenshot showing Forecasting page content and URL bar reflecting the correct route.

### VAL-FOUND-009: Deal Inspections Navigation Link Routes Correctly
Clicking the "Deal Inspections" link in the sidebar navigates to the Deal Inspections page and the URL updates to the deal-inspections route. The Deal Inspections page content renders without errors.
Tool: agent-browser
Evidence: Screenshot showing Deal Inspections page content and URL bar reflecting the correct route.

### VAL-FOUND-010: Value Cards Navigation Link Routes Correctly
Clicking the "Value Cards" link in the sidebar navigates to the Value Cards page and the URL updates to the value-cards route. The Value Cards page content renders without errors.
Tool: agent-browser
Evidence: Screenshot showing Value Cards page content and URL bar reflecting the correct route.

### VAL-FOUND-011: Coaching Navigation Link Routes Correctly
Clicking the "Coaching" link in the sidebar navigates to the Coaching page and the URL updates to the coaching route. The Coaching page content renders without errors.
Tool: agent-browser
Evidence: Screenshot showing Coaching page content and URL bar reflecting the correct route.

### VAL-FOUND-012: Win/Loss Navigation Link Routes Correctly
Clicking the "Win/Loss" link in the sidebar navigates to the Win/Loss page and the URL updates to the win-loss route. The Win/Loss page content renders without errors.
Tool: agent-browser
Evidence: Screenshot showing Win/Loss page content and URL bar reflecting the correct route.

### VAL-FOUND-013: Active Navigation Link Is Visually Highlighted
When navigating to any section, the corresponding sidebar link displays an active/selected visual state (e.g., background highlight, bold text, or accent color) that clearly distinguishes it from inactive links.
Tool: agent-browser
Evidence: Screenshot showing the active nav link with distinct visual styling compared to other links.

### VAL-FOUND-014: Responsive Layout on Desktop Viewport
At a standard desktop viewport (1440×900), the app shell renders with the sidebar fully visible alongside the main content area. No horizontal scrollbar appears and content is not clipped or overlapping.
Tool: agent-browser
Evidence: Screenshot at 1440×900 viewport showing proper sidebar + content layout with no overflow.

### VAL-FOUND-015: Responsive Layout on Large Desktop Viewport
At a large desktop viewport (1920×1080), the layout scales appropriately — content uses available space without excessive whitespace or misalignment.
Tool: agent-browser
Evidence: Screenshot at 1920×1080 viewport showing properly scaled layout.

### VAL-FOUND-016: Responsive Layout on Small Desktop / Tablet Viewport
At a smaller viewport (1024×768), the sidebar and main content area adjust gracefully — either the sidebar collapses to icons/hamburger or content reflows without breaking.
Tool: agent-browser
Evidence: Screenshot at 1024×768 viewport showing adapted layout.

### VAL-FOUND-017: Professional Theme and Styling Consistency
All pages use consistent typography (font family, sizes, weights), color palette, spacing, and component styling. Buttons, inputs, cards, and tables follow a unified design language across Dashboard, Accounts, and Contacts pages.
Tool: agent-browser
Evidence: Screenshots of at least 3 different pages side-by-side demonstrating visual consistency.

### VAL-FOUND-018: Loading State Displays During Data Fetch
When navigating to a data-driven page (e.g., Accounts list), a loading indicator (spinner, skeleton, or shimmer) appears while data is being fetched from the API. The loading state disappears once data renders.
Tool: agent-browser
Evidence: Screenshot or screen recording capturing the loading state before data appears.

### VAL-FOUND-019: Loading State on Initial App Load
On first load of the application (cold start), a loading indicator or splash state is shown while the app shell initializes and data loads.
Tool: agent-browser
Evidence: Screenshot capturing initial loading state before the full app shell renders.

### VAL-FOUND-020: Error State Displays on API Failure
When the API returns an error (e.g., network failure, 500 response), the page displays a user-friendly error message with an option to retry. The error does not crash the app or show a raw stack trace.
Tool: agent-browser
Evidence: Screenshot showing error state UI with retry option (simulated via network interception or server shutdown).

### VAL-FOUND-021: Error State on Invalid Route (404)
Navigating to a non-existent route (e.g., /nonexistent-page) displays a proper 404 page or redirects to a known page. No blank screen or unhandled error.
Tool: agent-browser
Evidence: Screenshot of the 404/not-found page when navigating to an invalid URL.

### VAL-FOUND-022: Seed Data Populates on First Run
When the application connects to a fresh MongoDB database (or seeds are triggered), sample data for accounts, contacts, and opportunities is created. Navigating to the Accounts list shows pre-populated seed accounts.
Tool: agent-browser
Evidence: Screenshot of Accounts list showing seed data entries immediately after initial setup.

### VAL-FOUND-023: Seed Data Includes Contacts
After seeding, the Contacts list page displays pre-populated seed contacts that are linked to the seed accounts.
Tool: agent-browser
Evidence: Screenshot of Contacts list showing seed data entries with account associations.

### VAL-FOUND-024: Seed Data Includes Opportunities
After seeding, the Opportunities list page displays pre-populated seed opportunities linked to accounts and contacts.
Tool: agent-browser
Evidence: Screenshot of Opportunities list showing seed data entries.

### VAL-FOUND-025: Sidebar Persists Across Navigation
The sidebar remains visible and does not re-render or flash when navigating between pages. Navigation transitions are smooth without full page reloads.
Tool: agent-browser
Evidence: Screen recording or sequential screenshots showing sidebar persistence during navigation between 3+ pages.

### VAL-FOUND-026: Browser Back/Forward Navigation Works
After navigating through multiple pages via the sidebar, using the browser back and forward buttons correctly returns to previously visited pages with proper content rendering.
Tool: agent-browser
Evidence: Sequential screenshots showing correct page content after using browser back/forward buttons.

### VAL-FOUND-027: Page Title Updates Per Route
The browser tab title updates to reflect the current page (e.g., "Accounts | Sales Force Manager", "Contacts | Sales Force Manager") when navigating between sections.
Tool: agent-browser
Evidence: Screenshots of browser tab showing distinct titles on at least 3 different pages.

---

## Accounts

### VAL-ACCT-001: Account List Page Renders
Navigating to the Accounts page displays a list/table of accounts with columns for key fields (name, industry, segment, ICP tier, ARR). The page title or heading reads "Accounts".
Tool: agent-browser
Evidence: Screenshot of the Accounts list page showing the table/list with column headers and data rows.

### VAL-ACCT-002: Account Search by Name
Typing a partial account name in the search input filters the account list in real-time to show only matching accounts. Clearing the search restores the full list.
Tool: agent-browser
Evidence: Screenshot showing filtered results after typing a search query, and full list after clearing.

### VAL-ACCT-003: Account Search Case Insensitivity
Searching for an account name in different cases (e.g., "acme", "ACME", "Acme") returns the same results regardless of case.
Tool: agent-browser
Evidence: Screenshots showing identical search results for different case variations of the same query.

### VAL-ACCT-004: Account Search with No Results
Searching for a non-existent account name displays an empty state message (e.g., "No accounts found") instead of a blank table.
Tool: agent-browser
Evidence: Screenshot showing the empty state message when search yields no results.

### VAL-ACCT-005: Filter Accounts by Segment
Selecting a segment filter (e.g., Enterprise, Mid-Market, SMB) filters the account list to show only accounts in that segment. The filter selection is visually indicated.
Tool: agent-browser
Evidence: Screenshot showing filtered accounts for a specific segment with the filter control in active state.

### VAL-ACCT-006: Filter Accounts by ICP Tier
Selecting an ICP tier filter (e.g., Tier 1, Tier 2, Tier 3) filters the account list to show only accounts matching that tier.
Tool: agent-browser
Evidence: Screenshot showing filtered accounts for a specific ICP tier.

### VAL-ACCT-007: Filter Accounts by Industry
Selecting an industry filter (e.g., Technology, Healthcare, Finance) filters the account list to show only accounts in that industry.
Tool: agent-browser
Evidence: Screenshot showing filtered accounts for a specific industry.

### VAL-ACCT-008: Combined Filters Work Correctly
Applying multiple filters simultaneously (e.g., Segment = Enterprise AND Industry = Technology) shows only accounts matching ALL active filter criteria. The result count is correct.
Tool: agent-browser
Evidence: Screenshot showing accounts matching multiple active filters, with filter controls all showing active state.

### VAL-ACCT-009: Filter Plus Search Work Together
Applying a filter (e.g., Segment = Enterprise) and then typing a search query further narrows results to accounts matching both the filter and the search term.
Tool: agent-browser
Evidence: Screenshot showing accounts matching both an active filter and a search query.

### VAL-ACCT-010: Clear All Filters
After applying one or more filters, clicking a "Clear filters" or "Reset" action removes all active filters and restores the full unfiltered account list.
Tool: agent-browser
Evidence: Screenshot showing full account list restored after clearing all filters.

### VAL-ACCT-011: Sort Accounts by Name
Clicking the Name column header sorts accounts alphabetically (A-Z). Clicking again reverses the sort order (Z-A). A sort direction indicator (arrow) is visible.
Tool: agent-browser
Evidence: Screenshots showing accounts sorted A-Z and Z-A with sort indicator visible.

### VAL-ACCT-012: Sort Accounts by ARR
Clicking the ARR column header sorts accounts by annual recurring revenue in ascending order. Clicking again sorts descending. Numeric sort is correct (not lexicographic).
Tool: agent-browser
Evidence: Screenshots showing accounts sorted by ARR ascending and descending with correct numeric ordering.

### VAL-ACCT-013: Sort Accounts by Employee Count
Sorting by employee count orders accounts numerically. Verifying that 50 < 100 < 1000 (not "100" < "1000" < "50" lexicographic).
Tool: agent-browser
Evidence: Screenshot showing accounts sorted by employee count in correct numeric order.

### VAL-ACCT-014: Create Account — Form Opens
Clicking a "New Account" or "Add Account" button opens a form (modal or dedicated page) with input fields for all account attributes: name, industry, employee count, ARR, ICP tier, segment, territory, products owned, and expansion potential.
Tool: agent-browser
Evidence: Screenshot of the create account form showing all input fields.

### VAL-ACCT-015: Create Account — All Fields Populated
Filling in all fields (name, industry, employee count, ARR, ICP tier, segment, territory, products owned, expansion potential) and submitting the form successfully creates a new account. The new account appears in the account list.
Tool: agent-browser
Evidence: Screenshots of the filled form, the success feedback, and the account list showing the new entry.

### VAL-ACCT-016: Create Account — Required Field Validation (Name)
Submitting the create account form without a name displays a validation error message indicating that the name field is required. The form does not submit.
Tool: agent-browser
Evidence: Screenshot showing the validation error message on the name field.

### VAL-ACCT-017: Create Account — Required Field Validation (Industry)
Submitting the create account form without selecting an industry displays a validation error. The form does not submit.
Tool: agent-browser
Evidence: Screenshot showing the validation error for the missing industry field.

### VAL-ACCT-018: Create Account — Required Field Validation (Segment)
Submitting the create account form without selecting a segment displays a validation error. The form does not submit.
Tool: agent-browser
Evidence: Screenshot showing the validation error for the missing segment field.

### VAL-ACCT-019: Create Account — Numeric Validation on Employee Count
Entering a non-numeric value (e.g., "abc") in the employee count field shows a validation error. Entering a negative number also shows an error. Only positive integers are accepted.
Tool: agent-browser
Evidence: Screenshot showing validation errors for non-numeric and negative employee count inputs.

### VAL-ACCT-020: Create Account — Numeric Validation on ARR
Entering a non-numeric value in the ARR field shows a validation error. Entering a negative number also shows an error. Only non-negative numeric values (including decimals) are accepted.
Tool: agent-browser
Evidence: Screenshot showing validation error for invalid ARR input.

### VAL-ACCT-021: Create Account — Duplicate Name Handling
Attempting to create an account with a name that already exists either shows a warning/error or creates it with a distinguishing note. The system does not silently create exact duplicates without user awareness.
Tool: agent-browser
Evidence: Screenshot showing the duplicate name handling behavior (error or disambiguation).

### VAL-ACCT-022: Create Account — Cancel Discards Changes
Clicking "Cancel" on the create account form discards all entered data and returns to the account list. No new account is created.
Tool: agent-browser
Evidence: Screenshot showing return to account list with no new entry after canceling the form.

### VAL-ACCT-023: Create Account — ICP Tier Dropdown Options
The ICP tier field presents a dropdown or select with the correct options (e.g., Tier 1, Tier 2, Tier 3). No free-text entry is allowed for this field.
Tool: agent-browser
Evidence: Screenshot showing the ICP tier dropdown with all available options.

### VAL-ACCT-024: Create Account — Segment Dropdown Options
The segment field presents a dropdown or select with correct options (e.g., Enterprise, Mid-Market, SMB). No free-text entry is allowed.
Tool: agent-browser
Evidence: Screenshot showing the segment dropdown with all available options.

### VAL-ACCT-025: Create Account — Products Owned Multi-Select
The products owned field allows selecting multiple products. Selected products are visually indicated (chips, checkmarks, etc.).
Tool: agent-browser
Evidence: Screenshot showing multiple products selected with visual indicators.

### VAL-ACCT-026: Create Account — Expansion Potential Selection
The expansion potential field allows selection from predefined options (e.g., High, Medium, Low) or a qualitative input. The selected value persists when the account is saved.
Tool: agent-browser
Evidence: Screenshot showing the expansion potential field with options and a saved value on the detail page.

### VAL-ACCT-027: Edit Account — Form Pre-Populated
Clicking "Edit" on an existing account opens the edit form with all current field values pre-populated (name, industry, employee count, ARR, ICP tier, segment, territory, products owned, expansion potential).
Tool: agent-browser
Evidence: Screenshot of the edit form with all fields showing the current account data.

### VAL-ACCT-028: Edit Account — Update Name
Changing the account name in the edit form and saving updates the name. The updated name appears in the account list and on the account detail page.
Tool: agent-browser
Evidence: Screenshots showing the name change in the edit form, confirmation, and the updated name on the list/detail page.

### VAL-ACCT-029: Edit Account — Update Numeric Fields
Changing the employee count and ARR fields in the edit form and saving persists the new values. The updated values display correctly on the detail page.
Tool: agent-browser
Evidence: Screenshot of the detail page showing updated numeric values after edit.

### VAL-ACCT-030: Edit Account — Update All Fields
Modifying every field on the edit form and saving persists all changes. The account detail page reflects every updated value.
Tool: agent-browser
Evidence: Screenshot of the detail page showing all updated fields after a comprehensive edit.

### VAL-ACCT-031: Edit Account — Validation Still Enforced
When editing an account, clearing the required name field and attempting to save displays a validation error. The same validations from create apply during edit.
Tool: agent-browser
Evidence: Screenshot showing validation error on the edit form when name is cleared.

### VAL-ACCT-032: Edit Account — Cancel Preserves Original Data
Clicking "Cancel" on the edit form discards changes and returns to the previous view. The original account data remains unchanged.
Tool: agent-browser
Evidence: Screenshot showing the account detail page with original (unmodified) data after canceling an edit.

### VAL-ACCT-033: Delete Account — Confirmation Dialog
Clicking "Delete" on an account triggers a confirmation dialog asking the user to confirm the deletion. The dialog clearly identifies which account will be deleted.
Tool: agent-browser
Evidence: Screenshot of the confirmation dialog showing the account name and confirm/cancel options.

### VAL-ACCT-034: Delete Account — Confirm Removes Account
Confirming the deletion removes the account from the list. The deleted account is no longer visible in the account list or accessible by its URL.
Tool: agent-browser
Evidence: Screenshot of the account list without the deleted account, and a 404/redirect when navigating to the deleted account's detail URL.

### VAL-ACCT-035: Delete Account — Cancel Preserves Account
Clicking "Cancel" on the delete confirmation dialog returns to the previous view without deleting the account. The account remains in the list.
Tool: agent-browser
Evidence: Screenshot showing the account still present in the list after canceling deletion.

### VAL-ACCT-036: Delete Account — Cascading Impact Notice
When deleting an account that has associated contacts and opportunities, the confirmation dialog warns the user about the associated records that will be affected (orphaned or cascade-deleted).
Tool: agent-browser
Evidence: Screenshot of the delete confirmation dialog showing the warning about associated contacts/opportunities.

### VAL-ACCT-037: Account Detail Page — All Info Displayed
Navigating to an account detail page displays all account attributes: name, industry, employee count, ARR, ICP tier, segment, territory, products owned, and expansion potential. All values match what was entered during creation.
Tool: agent-browser
Evidence: Screenshot of the account detail page showing all fields with correct values.

### VAL-ACCT-038: Account Detail Page — Associated Contacts List
The account detail page shows a section listing all contacts associated with that account. Each contact shows at minimum: name, title, and role.
Tool: agent-browser
Evidence: Screenshot of the account detail page showing the associated contacts section with contact entries.

### VAL-ACCT-039: Account Detail Page — Associated Opportunities List
The account detail page shows a section listing all opportunities associated with that account. Each opportunity shows at minimum: name, stage, and value.
Tool: agent-browser
Evidence: Screenshot of the account detail page showing the associated opportunities section with opportunity entries.

### VAL-ACCT-040: Account Detail Page — Activity Timeline
The account detail page shows an activity timeline or history section displaying recent actions (e.g., account created, fields updated, contacts added). Entries are displayed in reverse chronological order.
Tool: agent-browser
Evidence: Screenshot of the activity timeline section on the account detail page showing chronological entries.

### VAL-ACCT-041: Account Detail Page — Empty Contacts List
When an account has no associated contacts, the contacts section displays an empty state message (e.g., "No contacts yet") and optionally a CTA to add a contact.
Tool: agent-browser
Evidence: Screenshot of the contacts section on an account detail page showing the empty state.

### VAL-ACCT-042: Account Detail Page — Empty Opportunities List
When an account has no associated opportunities, the opportunities section displays an empty state message (e.g., "No opportunities yet") and optionally a CTA to create one.
Tool: agent-browser
Evidence: Screenshot of the opportunities section on an account detail page showing the empty state.

### VAL-ACCT-043: Account Detail Page — Navigate to Contact
Clicking a contact name in the associated contacts list navigates to that contact's detail page.
Tool: agent-browser
Evidence: Screenshot showing navigation from the account's contacts list to the contact detail page.

### VAL-ACCT-044: Account Detail Page — Navigate to Opportunity
Clicking an opportunity name in the associated opportunities list navigates to that opportunity's detail page.
Tool: agent-browser
Evidence: Screenshot showing navigation from the account's opportunities list to the opportunity detail page.

### VAL-ACCT-045: Empty State When No Accounts Exist
When the database has no accounts (e.g., fresh install without seed data), the Accounts page displays an empty state message (e.g., "No accounts yet") with a CTA button to create the first account.
Tool: agent-browser
Evidence: Screenshot of the Accounts page showing the empty state with a create CTA.

### VAL-ACCT-046: Pagination or Infinite Scroll — Initial Page Load
When the database contains more accounts than the page size (e.g., >20), only the first page of results is shown. A pagination control (page numbers, next/prev) or infinite scroll trigger is visible.
Tool: agent-browser
Evidence: Screenshot showing the first page of accounts with pagination controls or scroll indicator.

### VAL-ACCT-047: Pagination — Navigate to Next Page
Clicking the "Next" button or page 2 in pagination controls loads the next set of accounts. The displayed accounts change and the pagination state updates.
Tool: agent-browser
Evidence: Screenshots showing page 1 and page 2 with different account entries and updated pagination controls.

### VAL-ACCT-048: Pagination — Filters Persist Across Pages
Applying a filter and then navigating to page 2 still shows filtered results — not the unfiltered second page. The filter remains active during pagination.
Tool: agent-browser
Evidence: Screenshot showing filtered results on page 2 with the filter still active.

### VAL-ACCT-049: Account List — Row Click Navigates to Detail
Clicking an account row (or the account name link) in the list navigates to that account's detail page.
Tool: agent-browser
Evidence: Screenshot showing the account detail page after clicking a row in the list.

### VAL-ACCT-050: Account List — Correct Data After Create
After creating a new account, returning to the account list shows the new account in the correct position based on the current sort order. No page refresh is required.
Tool: agent-browser
Evidence: Screenshot of the account list showing the newly created account in its expected sort position.

### VAL-ACCT-051: Account List — Correct Data After Edit
After editing an account's name, returning to the account list shows the updated name. The list reflects the most current data.
Tool: agent-browser
Evidence: Screenshot of the account list showing the updated account name.

### VAL-ACCT-052: Account List — Correct Data After Delete
After deleting an account, the account list updates to remove the deleted entry. The total count (if shown) decrements by one.
Tool: agent-browser
Evidence: Screenshot of the account list without the deleted account and with the correct count.

### VAL-ACCT-053: Account — Employee Count Boundary: Zero
Creating an account with employee count of 0 is accepted and displays correctly. This handles the edge case of a pre-revenue startup with no employees besides founders.
Tool: agent-browser
Evidence: Screenshot showing account detail page with employee count displaying as 0.

### VAL-ACCT-054: Account — ARR Boundary: Zero
Creating an account with ARR of 0 (or $0) is accepted and displays correctly. This handles pre-revenue or prospect accounts.
Tool: agent-browser
Evidence: Screenshot showing account detail page with ARR displaying as $0.

### VAL-ACCT-055: Account — Large ARR Value
Creating an account with a very large ARR (e.g., $999,999,999) is accepted and displays with proper formatting (e.g., commas, currency symbol).
Tool: agent-browser
Evidence: Screenshot showing account detail page with a large ARR value properly formatted.

### VAL-ACCT-056: Account — Territory Field Accepts Text
The territory field accepts free-text input (e.g., "US West", "EMEA - DACH", "APAC"). Saved values display correctly on the detail page.
Tool: agent-browser
Evidence: Screenshot showing a territory value on the account detail page.

### VAL-ACCT-057: Account — Special Characters in Name
Creating an account with special characters in the name (e.g., "O'Reilly & Associates, Inc.") succeeds and the name displays correctly without encoding issues.
Tool: agent-browser
Evidence: Screenshot showing the account with special characters in the name rendered correctly.

---

## Contacts

### VAL-CONT-001: Contact List Page Renders
Navigating to the Contacts page displays a list/table of contacts with columns for key fields (name, title, email, account, role, engagement level). The page title or heading reads "Contacts".
Tool: agent-browser
Evidence: Screenshot of the Contacts list page showing the table/list with column headers and data rows.

### VAL-CONT-002: Contact Search by Name
Typing a partial contact name in the search input filters the contact list in real-time to show only matching contacts. Clearing the search restores the full list.
Tool: agent-browser
Evidence: Screenshot showing filtered results after typing a search query, and full list after clearing.

### VAL-CONT-003: Contact Search by Email
Searching by a partial email address filters contacts to show matches. This verifies that search covers the email field, not just the name.
Tool: agent-browser
Evidence: Screenshot showing contacts filtered by a partial email address search.

### VAL-CONT-004: Contact Search with No Results
Searching for a non-existent contact name displays an empty state message (e.g., "No contacts found") instead of a blank table.
Tool: agent-browser
Evidence: Screenshot showing the empty state message when search yields no results.

### VAL-CONT-005: Filter Contacts by Engagement Level — Champion
Selecting the "Champion" engagement level filter shows only contacts marked as champions.
Tool: agent-browser
Evidence: Screenshot showing the filtered list with only champion-level contacts and the filter in active state.

### VAL-CONT-006: Filter Contacts by Engagement Level — Supporter
Selecting the "Supporter" engagement level filter shows only contacts marked as supporters.
Tool: agent-browser
Evidence: Screenshot showing the filtered list with only supporter-level contacts.

### VAL-CONT-007: Filter Contacts by Engagement Level — Neutral
Selecting the "Neutral" engagement level filter shows only contacts marked as neutral.
Tool: agent-browser
Evidence: Screenshot showing the filtered list with only neutral-level contacts.

### VAL-CONT-008: Filter Contacts by Engagement Level — Blocker
Selecting the "Blocker" engagement level filter shows only contacts marked as blockers.
Tool: agent-browser
Evidence: Screenshot showing the filtered list with only blocker-level contacts.

### VAL-CONT-009: Filter Contacts by Relationship Strength
Selecting a relationship strength filter (e.g., Strong, Medium, Weak) shows only contacts at that strength level.
Tool: agent-browser
Evidence: Screenshot showing contacts filtered by relationship strength with the filter control active.

### VAL-CONT-010: Filter Contacts by Account
Filtering contacts by a specific account shows only contacts associated with that account.
Tool: agent-browser
Evidence: Screenshot showing contacts filtered by account association.

### VAL-CONT-011: Combined Filters Work Correctly
Applying multiple filters simultaneously (e.g., Engagement = Champion AND Relationship Strength = Strong) shows only contacts matching ALL active criteria.
Tool: agent-browser
Evidence: Screenshot showing contacts matching multiple active filters.

### VAL-CONT-012: Filter Plus Search Work Together
Applying a filter (e.g., Engagement = Blocker) and then typing a search query further narrows results to contacts matching both the filter and search term.
Tool: agent-browser
Evidence: Screenshot showing contacts matching both an active filter and a search query.

### VAL-CONT-013: Clear All Filters
After applying one or more filters, clicking a "Clear filters" or "Reset" action removes all active filters and restores the full unfiltered contact list.
Tool: agent-browser
Evidence: Screenshot showing full contact list restored after clearing all filters.

### VAL-CONT-014: Create Contact — Form Opens
Clicking a "New Contact" or "Add Contact" button opens a form with input fields for all contact attributes: name, title, email, phone, role, persona, account association, relationship strength, and engagement level.
Tool: agent-browser
Evidence: Screenshot of the create contact form showing all input fields.

### VAL-CONT-015: Create Contact — All Fields Populated
Filling in all fields (name, title, email, phone, role, persona, account association, relationship strength, engagement level) and submitting the form successfully creates a new contact. The new contact appears in the contact list.
Tool: agent-browser
Evidence: Screenshots of the filled form, the success feedback, and the contact list showing the new entry.

### VAL-CONT-016: Create Contact — Required Field Validation (Name)
Submitting the create contact form without a name displays a validation error message indicating that the name field is required. The form does not submit.
Tool: agent-browser
Evidence: Screenshot showing the validation error message on the name field.

### VAL-CONT-017: Create Contact — Required Field Validation (Email)
Submitting the create contact form without an email displays a validation error. The form does not submit.
Tool: agent-browser
Evidence: Screenshot showing the validation error for the missing email field.

### VAL-CONT-018: Create Contact — Email Format Validation
Entering an invalid email format (e.g., "notanemail", "user@", "@domain.com") shows a validation error. Only properly formatted emails are accepted.
Tool: agent-browser
Evidence: Screenshot showing validation error for an improperly formatted email address.

### VAL-CONT-019: Create Contact — Phone Format Validation
Entering an invalid phone number displays a validation error or the field accepts various formats gracefully (e.g., "+1-555-123-4567", "(555) 123-4567", "5551234567").
Tool: agent-browser
Evidence: Screenshot showing phone validation behavior with valid and invalid inputs.

### VAL-CONT-020: Create Contact — Account Association via Dropdown
The account association field presents a dropdown or searchable select listing all existing accounts. Selecting an account links the contact to that account.
Tool: agent-browser
Evidence: Screenshot showing the account dropdown with available accounts listed.

### VAL-CONT-021: Create Contact — Role Field
The role field allows selection from defined roles (e.g., Decision Maker, Economic Buyer, Technical Evaluator, Champion, Influencer, End User). The selected role persists after save.
Tool: agent-browser
Evidence: Screenshot showing the role field options and the saved role on the contact detail page.

### VAL-CONT-022: Create Contact — Persona Field
The persona field allows categorization (e.g., Executive, Technical, Business, Operations). The selected persona persists after save.
Tool: agent-browser
Evidence: Screenshot showing the persona field with options and the saved value on the detail page.

### VAL-CONT-023: Create Contact — Relationship Strength Selection
The relationship strength field allows selection from defined levels (e.g., Strong, Medium, Weak, None/New). The selected value is displayed on the contact detail page.
Tool: agent-browser
Evidence: Screenshot showing the relationship strength options and saved value.

### VAL-CONT-024: Create Contact — Engagement Level Selection
The engagement level field allows selection from: Champion, Supporter, Neutral, Blocker. The selected value is displayed on the contact detail page with appropriate visual styling (e.g., color-coded badge).
Tool: agent-browser
Evidence: Screenshot showing the engagement level options and the styled badge on the detail page.

### VAL-CONT-025: Create Contact — Cancel Discards Changes
Clicking "Cancel" on the create contact form discards all entered data and returns to the contact list. No new contact is created.
Tool: agent-browser
Evidence: Screenshot showing return to contact list with no new entry after canceling the form.

### VAL-CONT-026: Create Contact — Duplicate Email Handling
Attempting to create a contact with an email address that already exists shows a validation error or warning. The system prevents or warns about duplicate emails.
Tool: agent-browser
Evidence: Screenshot showing the duplicate email handling behavior.

### VAL-CONT-027: Edit Contact — Form Pre-Populated
Clicking "Edit" on an existing contact opens the edit form with all current field values pre-populated (name, title, email, phone, role, persona, account, relationship strength, engagement level).
Tool: agent-browser
Evidence: Screenshot of the edit form with all fields showing the current contact data.

### VAL-CONT-028: Edit Contact — Update Name and Title
Changing the contact name and title in the edit form and saving updates both values. The updated values appear on the contact detail page and in the contact list.
Tool: agent-browser
Evidence: Screenshots showing the updated name and title on the detail page and in the list.

### VAL-CONT-029: Edit Contact — Change Account Association
Changing the account association from Account A to Account B and saving persists the change. The contact now appears under Account B's contact list and no longer under Account A's.
Tool: agent-browser
Evidence: Screenshots of Account A's detail (contact absent) and Account B's detail (contact present) after re-association.

### VAL-CONT-030: Edit Contact — Change Engagement Level
Changing a contact's engagement level (e.g., from Neutral to Champion) and saving persists the change. The updated level shows on the detail page and in filtered views.
Tool: agent-browser
Evidence: Screenshot showing the updated engagement level and the contact appearing in the Champion filter.

### VAL-CONT-031: Edit Contact — Change Relationship Strength
Changing a contact's relationship strength and saving persists the change. The updated strength displays correctly on the detail page.
Tool: agent-browser
Evidence: Screenshot showing the updated relationship strength on the contact detail page.

### VAL-CONT-032: Edit Contact — Validation Still Enforced
When editing a contact, clearing the required name field and attempting to save displays a validation error. The same validations from create apply during edit.
Tool: agent-browser
Evidence: Screenshot showing validation error on the edit form when name is cleared.

### VAL-CONT-033: Edit Contact — Cancel Preserves Original Data
Clicking "Cancel" on the edit form discards changes and returns to the previous view. The original contact data remains unchanged.
Tool: agent-browser
Evidence: Screenshot showing the contact detail page with original (unmodified) data after canceling an edit.

### VAL-CONT-034: Delete Contact — Confirmation Dialog
Clicking "Delete" on a contact triggers a confirmation dialog asking the user to confirm the deletion. The dialog clearly identifies which contact will be deleted.
Tool: agent-browser
Evidence: Screenshot of the confirmation dialog showing the contact name and confirm/cancel options.

### VAL-CONT-035: Delete Contact — Confirm Removes Contact
Confirming the deletion removes the contact from the list. The deleted contact is no longer visible in the contact list, the parent account's contact list, or accessible by its URL.
Tool: agent-browser
Evidence: Screenshot of the contact list without the deleted contact, and the parent account detail showing one fewer contact.

### VAL-CONT-036: Delete Contact — Cancel Preserves Contact
Clicking "Cancel" on the delete confirmation dialog returns to the previous view without deleting the contact. The contact remains in the list.
Tool: agent-browser
Evidence: Screenshot showing the contact still present in the list after canceling deletion.

### VAL-CONT-037: Contact Detail Page — All Info Displayed
Navigating to a contact detail page displays all contact attributes: name, title, email, phone, role, persona, linked account, relationship strength, and engagement level. All values match what was entered during creation.
Tool: agent-browser
Evidence: Screenshot of the contact detail page showing all fields with correct values.

### VAL-CONT-038: Contact Detail Page — Linked Account Navigation
The contact detail page shows the associated account name as a clickable link. Clicking it navigates to that account's detail page.
Tool: agent-browser
Evidence: Screenshot showing the contact detail page with the account link, and the resulting account detail page after clicking.

### VAL-CONT-039: Contact Detail Page — Email is Clickable
The email address on the contact detail page is rendered as a mailto: link that opens the user's email client when clicked.
Tool: agent-browser
Evidence: Screenshot showing the email as a clickable link (inspecting href confirms mailto: prefix).

### VAL-CONT-040: Contact Detail Page — Phone is Clickable
The phone number on the contact detail page is rendered as a tel: link for click-to-call functionality.
Tool: agent-browser
Evidence: Screenshot showing the phone as a clickable link (inspecting href confirms tel: prefix).

### VAL-CONT-041: Multi-Threading Visualization — Multiple Contacts Per Account
On the account detail page, when an account has 3+ contacts with different engagement levels (e.g., 1 Champion, 1 Supporter, 1 Blocker), a multi-threading visualization displays all contacts with their engagement levels visually differentiated (e.g., color-coded cards, badges, or org-chart style).
Tool: agent-browser
Evidence: Screenshot of the multi-threading visualization on an account with 3+ contacts at different engagement levels.

### VAL-CONT-042: Multi-Threading Visualization — Engagement Level Visual Coding
Each engagement level in the multi-threading view is visually distinct: Champions are highlighted positively (e.g., green), Blockers are highlighted as risks (e.g., red), Supporters are shown warmly (e.g., blue), and Neutrals are shown with a muted style (e.g., gray).
Tool: agent-browser
Evidence: Screenshot showing all four engagement levels with distinct visual styling in the multi-threading view.

### VAL-CONT-043: Multi-Threading Visualization — Shows Role and Relationship
The multi-threading visualization shows each contact's role (e.g., Decision Maker, Technical Evaluator) and relationship strength alongside their engagement level, providing a complete stakeholder map.
Tool: agent-browser
Evidence: Screenshot of the multi-threading view showing role, relationship strength, and engagement level for each contact.

### VAL-CONT-044: Multi-Threading — Single Contact Account
When an account has only one contact, the multi-threading view still renders correctly, potentially with a prompt to add more contacts for better multi-threading coverage.
Tool: agent-browser
Evidence: Screenshot of the multi-threading view for a single-contact account.

### VAL-CONT-045: Multi-Threading — No Contacts Account
When an account has zero contacts, the multi-threading section shows an appropriate empty state (e.g., "No contacts mapped. Add contacts to build your multi-threading strategy.").
Tool: agent-browser
Evidence: Screenshot of the multi-threading section on an account with no contacts showing the empty state.

### VAL-CONT-046: Contact List — Empty State When No Contacts Exist
When the database has no contacts (e.g., fresh install without seed data), the Contacts page displays an empty state message (e.g., "No contacts yet") with a CTA button to create the first contact.
Tool: agent-browser
Evidence: Screenshot of the Contacts page showing the empty state with a create CTA.

### VAL-CONT-047: Contact List — Row Click Navigates to Detail
Clicking a contact row (or the contact name link) in the list navigates to that contact's detail page.
Tool: agent-browser
Evidence: Screenshot showing the contact detail page after clicking a row in the list.

### VAL-CONT-048: Contact List — Correct Data After Create
After creating a new contact, returning to the contact list shows the new contact. No page refresh is required.
Tool: agent-browser
Evidence: Screenshot of the contact list showing the newly created contact.

### VAL-CONT-049: Contact List — Correct Data After Edit
After editing a contact's title, returning to the contact list shows the updated title.
Tool: agent-browser
Evidence: Screenshot of the contact list showing the updated contact title.

### VAL-CONT-050: Contact List — Correct Data After Delete
After deleting a contact, the contact list updates to remove the deleted entry.
Tool: agent-browser
Evidence: Screenshot of the contact list without the deleted contact.

### VAL-CONT-051: Contact — Special Characters in Name
Creating a contact with special characters (e.g., "José García-López") succeeds and the name displays correctly with proper Unicode rendering.
Tool: agent-browser
Evidence: Screenshot showing the contact with special characters rendered correctly.

### VAL-CONT-052: Contact — Long Email Address
Creating a contact with a long but valid email (e.g., "very.long.email.address+tag@subdomain.example.co.uk") is accepted and displays without truncation or layout breaking.
Tool: agent-browser
Evidence: Screenshot showing the long email address displayed correctly on the contact detail page.

### VAL-CONT-053: Contact — Engagement Level Badge Styling on List
In the contact list view, each contact's engagement level is displayed as a color-coded badge or tag (Champion = green, Supporter = blue, Neutral = gray, Blocker = red) for quick visual scanning.
Tool: agent-browser
Evidence: Screenshot of the contact list showing multiple contacts with different engagement level badges in distinct colors.

### VAL-CONT-054: Contact — Relationship Strength Indicator on List
In the contact list view, each contact's relationship strength is displayed as a visual indicator (e.g., filled dots, progress bar, or strength label) for quick assessment.
Tool: agent-browser
Evidence: Screenshot of the contact list showing relationship strength indicators for multiple contacts.

### VAL-CONT-055: Contact — Sort by Name
Clicking the Name column header sorts contacts alphabetically. Clicking again reverses the sort order.
Tool: agent-browser
Evidence: Screenshots showing contacts sorted A-Z and Z-A.

### VAL-CONT-056: Contact — Sort by Account
Clicking the Account column header sorts contacts by their associated account name alphabetically.
Tool: agent-browser
Evidence: Screenshot showing contacts sorted by account name.

### VAL-CONT-057: Contact — Pagination or Infinite Scroll
When the database contains more contacts than the page size, pagination controls or infinite scroll are available to navigate through the full list.
Tool: agent-browser
Evidence: Screenshot showing pagination controls or scroll trigger with a large contact set.
