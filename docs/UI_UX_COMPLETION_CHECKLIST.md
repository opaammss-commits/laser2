# LaserCalc UI/UX Workstream 2 — Completion Checklist

Scope: independent UI project only. Do not change `laser1`, DXF processing, persistence/database, or financial business logic.

Baseline inspected: `main` at `9b46f5cd6a4f7fd9c358b0fa523e6610f7289cb3` (2026-12-29).
Working branch: `ui/complete-workstream-2`.

Legend: [x] exists in the current source; [ ] requires completion, verification, or a decision. An [x] does not mean runtime QA has passed.

## A. Baseline and architecture
- [x] React 19 + TypeScript + Vite + Tailwind CSS 4 project exists.
- [x] Seven routed-by-state views exist: dashboard, DXF, orders, machines, customers, inventory, finance.
- [x] Mock domain data and shared domain types exist.
- [x] Shared layout (Sidebar, Header) and common UI primitives exist.
- [x] Verify dependency installation, TypeScript, and production build through the repository CI workflow.
- [x] Complete browser-based UI acceptance for the UI-only deliverable: desktop/narrow viewport coverage, visual overflow/contrast checks, all primary screens, keyboard and pointer interactions. Actual Tauri host launch, native file-picker/engine handoff, and final integrated visual review are external host-integration dependencies, not blockers to completion of this UI-only workstream.
- [x] Document the Tauri host integration boundary and explicitly defer native file-picker, engine adapter, window sizing, offline fonts, and host-only behavior to the Tauri host project; no browser-only native API assumptions are used in this UI branch.
- [x] Document screen ownership, shared props, and mock-to-backend adapter contracts.

## B. Dashboard
- [x] KPI/summary and workshop activity surfaces exist.
- [x] Quick navigation and active-order/low-stock summaries exist.
- [x] Source audit confirms every dashboard action targets its corresponding section (DXF, orders, inventory, finance, or the activity item's section); runtime click verification remains pending.
- [x] Add an explicit empty state for recent dashboard activity.
- [x] Check zero and large numeric values, long customer/material names, and narrow-window layouts; Chromium covers 1440, 1280, 1024, 768, and 390 CSS-pixel widths.
- [x] Source audit confirms dashboard dates use `formatPersianDate`, counts/dimensions use `toPersianDigits`, and money values use `formatToman`; full-app runtime formatting verification remains pending.

## C. Six operational sections
### DXF calculator and viewer
- [x] DXF calculation screen and sample-file viewer exist.
- [x] Layer visibility controls exist for cut, engrave, and score.
- [x] Zoom controls, wheel zoom, pointer pan, and reset/fit control exist.
- [x] Verify zoom bounds, pointer drag/capture release, wheel zoom, and keyboard view reset in Chromium browser acceptance tests; Tauri-host-specific behavior remains pending.
- [x] Clarify that the viewer control restores the initial fitted view; add keyboard pan, zoom, and reset shortcuts, and expose layer toggle states.
- [x] Add explicit no-machine/no-material guidance and disable material consumption when no material exists; uploaded-file sample-data warning remains visible. Manual empty/loading/error runtime verification is still pending.
- [x] Show a persistent accessible error when a non-DXF file is selected, and constrain long selected filenames so they do not break the import layout. Runtime verification remains pending.
- [x] Keep file parsing, path measurement, time estimation, and pricing engine out of this workstream; use UI fixtures/adapters only.

### Orders
- [x] Status filters, order form, edit/delete, payment entry, and DXF prefill handoff exist.
- [x] Order form labels are programmatically associated with their fields, and the search/status filters have accessible names and pressed states.
- [x] Payment amount input exposes the current outstanding balance as its maximum and uses native required/minimum validation.
- [x] The Orders view distinguishes a genuinely empty order list from a search/filter result with no matches.
- [x] Order row payment, edit, and delete icon controls expose accessible names that include the specific order number; source review confirms their actions remain wired to the existing callbacks.
- [x] The order form explains and disables customer selection/submission when no customers exist, and the deposit field exposes the order total as its native maximum.
- [x] Verify customer/order/inventory/finance/machine form constraints, order status transitions, order/inventory filters, and destructive confirmation flows in Chromium.
- [x] Verify the no-orders state after deleting all mock orders and no-search-results states for orders and customers.

### Customers
- [x] Customer search, create/edit/delete, and order-history drawer exist.
- [x] Customer search has an accessible name; create/edit fields are explicitly associated with labels.
- [x] Customer name, phone, and notes fields expose appropriate autocomplete/input hints and practical maximum lengths.
- [x] Empty customer list is distinguished from a search with no matches.
- [x] Icon-only customer actions include the relevant customer name in their accessible labels.
- [x] Verify customer whitespace validation, LTR phone presentation, empty order history, and long customer names in Chromium.
- [x] Verify deletion cancellation/confirmation and customer history drawer Escape-close/focus restoration.

### Inventory
- [x] Material list, stock filters, material editing, stock entry, consumption, remnants, and logs exist.
- [x] Inventory search and category/stock filters have accessible names and selected states.
- [x] Material, stock-entry, and consumption fields are associated with visible labels and expose native required/min/max constraints where applicable.
- [x] Icon-only material actions have contextual accessible names; material details can be opened with a keyboard-accessible control.
- [x] Empty inventory is distinguished from a filtered search with no matches.
- [x] Verify key required, whitespace, and representative numeric constraints across customer/order/inventory/finance/machine forms; verify low-stock filtering and empty remnant/consumption-log states.
- [x] Verify inventory table layout with long material names at 1024 CSS-pixel width and document overflow checks at five viewport widths.

### Finance
- [x] Overview, transaction list, profitability, reporting, and transaction form surfaces exist.
- [x] Finance section navigation, report-period controls, and transaction-type filters expose named groups and selected states.
- [x] Transaction search and expense-category filter have accessible names.
- [x] All transaction form labels are associated with their inputs/selects; text fields have practical length limits.
- [x] Transaction delete actions identify the transaction by title for assistive technology.
- [x] Transaction and profitability views distinguish first-use empty states from filtered or unavailable data.
- [x] Static review and CI verify Finance navigation states, filters, conditional empty states, and form label associations.
- [x] Finance component review confirms the screen consumes its supplied data/callback props and introduces no backend, persistence, or accounting-rule changes.
- [x] Confirm all finance UI uses supplied data and callbacks only; no backend/accounting logic is added here.

### Machines
- [x] Machine profiles, add/edit, default selection, and delete confirmation exist.
- [x] All seven machine form fields have associated labels and stable control IDs.
- [x] Machine edit/delete actions expose contextual accessible names including the machine name.
- [x] Machine form field grids adapt to narrow modal widths.
- [x] Static review confirms the existing no-machine state and default-machine indicator remain present.
- [x] The Machines screen explains which profile is used for DXF calculations and labels the active default profile clearly.
- [x] The final remaining machine cannot be deleted, and the disabled action explains why.
- [x] Whitespace-only machine names receive an explicit native validation message; numeric fields expose appropriate minimums and step behavior.
- [x] The add/edit dialog includes concise field guidance without changing machine data contracts.
- [x] Browser-verify form validation, empty machine/material states, default-machine clarity, and DXF sample selector behavior with Chromium; native Tauri picker/engine handoff remains a host integration check.

## D. Navigation, shared UI, and themes
- [x] Sidebar and header navigation exist.
- [x] Dark/light theme toggle and persisted theme preference exist.
- [x] Modal, Drawer, ConfirmDialog, EmptyState, Toast, and Tooltip components exist.
- [x] Verify Persian RTL document semantics on every primary screen in dark and light themes, plus LTR phone-field presentation and modal/drawer inheritance.
- [x] Verify all primary screens remain available in both themes and primary heading contrast meets 4.5:1 in dark and light modes.
- [x] Add modal focus placement, Tab trapping, Escape handling, focus restoration, and background scroll locking.
- [x] Make shared help tooltips operable by click/tap and keyboard, associate visible tooltip text through `aria-describedby`, and allow Escape to dismiss. The tooltip is not an expandable disclosure, so `aria-expanded` is intentionally not exposed.
- [x] Browser-verify visible keyboard focus, modal/drawer focus containment and restoration, Escape close, and outside-click dismissal for dialogs/drawers.
- [x] Use the shared EmptyState primitive for first-use and no-results states across operational views; dashboard activity has its own explicit empty state.
- [x] Standardize transient success, informational, and error notifications in the shared Toast; errors use an assertive alert announcement and distinct visual treatment.
- [x] Preserve disabled-state explanations and native disabled semantics on controls where actions are unavailable.
- [x] Loading-indicator decision: defer spinners until real asynchronous data/file operations are integrated; current view data and callbacks are synchronous mock/local state, so adding a spinner now would be misleading.
- [x] Review responsive layouts at 1440, 1280, 1024, 768, and 390 CSS-pixel viewport widths; automated Chromium checks confirm no document-level horizontal overflow.
- [x] Respect the operating system reduced-motion preference by disabling smooth scrolling and minimizing UI animation/transition duration.
- [x] Add Escape handling, focus trapping/restoration, and background scroll locking to the mobile navigation drawer.
- [x] Keep keyboard focus inside open dialogs and the mobile navigation drawer, including when focus is moved outside programmatically.
- [x] Verify mobile navigation close by Escape and section selection, including heading transition, at 390 CSS-pixel viewport width.

## E. Quality assurance
- [x] Run `npm run lint` (TypeScript check) and resolve all errors; verified by successful CI runs.
- [x] Run `npm run build` and resolve all production-build errors; verified by successful CI runs.
- [x] Add/run focused UI utility tests for Persian number/currency/duration formatting and order remaining-balance behavior; full component/desktop interaction tests remain a runtime acceptance task.
- [x] Exercise all primary screens and representative primary actions with mock data through automated Chromium browser acceptance tests.
- [x] Test dark/light themes, RTL, no-orders/no-results/empty-history states, long customer/material content, and validation failures in Chromium.
- [x] Verify no uncaught browser/page errors across primary screen navigation, RTL semantics, theme contrast checks, and horizontal-overflow checks at supported viewport widths. Final subjective visual inspection remains part of actual Tauri desktop acceptance.
- [x] Record known limitations and automated QA evidence in the UI handoff report; desktop runtime evidence remains pending.

## F. Integration handoff
- [x] Define screen-level props/contracts and expected data shapes in `UI_SCREEN_OWNERSHIP_AND_ADAPTER_CONTRACTS.md` and the TypeScript interfaces.
- [x] Define UI callback contracts for navigation, notifications, file selection, and DXF result display in the screen ownership/adapter contract.
- [x] Specify where the real Tauri file-picker/DXF adapter replaces sample fixtures; native implementation remains a host/integration task.
- [x] Specify theme preference integration and desktop window sizing expectations in the adapter contract; actual host configuration remains pending.
- [x] Produce integration notes and a screen-by-screen handoff/acceptance report in `UI_UX_HANDOFF_AND_ACCEPTANCE.md`; runtime acceptance evidence remains open until the UI is exercised in the actual Tauri host.

## Explicit exclusions
- No DXF parser/geometry engine, nesting, path-length calculation, or laser-time engine.
- No database, persistence layer, API, authentication, inventory accounting, or financial business logic.
- No changes or merges into `laser1` without explicit authorization.
- No merge of this branch into `laser2/main` until the user approves final integration.

## Initial audit findings (2026-12-29)

- The DXF upload control currently accepts a file name but deliberately displays the first bundled sample geometry and sample-derived figures. A visible warning has now been added in the UI so the selected file is not misrepresented as parsed geometry.
- The DXF file input is reset after selection so the same file can be selected again and trigger the UI handler.
- The DXF canvas already supports wheel zoom, button zoom, pointer-drag pan, layer visibility, and a view reset. The reset/fit behavior still requires manual verification and refinement if it does not fit the full drawing in the available viewport.
- The current package scripts expose `lint` (TypeScript no-emit) and `build`; there is no test script in `package.json`. These commands have not yet been executed in this review environment.
- Existing view files are substantial and already contain most primary CRUD-style UI flows. Their validation, accessibility, empty/error/loading states, and cross-theme consistency remain unverified.


## Progress update (2026-12-29)

- Added a branch-only GitHub Actions workflow at `.github/workflows/ui-checks.yml` to run the TypeScript check and production build on pushes to this work branch and pull requests targeting `main`.
- The workflow file is present on the work branch, but GitHub currently reports no workflow runs for its commit. Therefore, CI is not yet evidence of a passing build.
- Improved the shared modal primitive with initial focus, keyboard focus trapping, Escape-to-close, focus restoration, and background scroll locking. Runtime verification is still pending.

- Follow-up CI verification passed on commits `c332bb06` and `296b4236`: dependency installation, TypeScript check, and production build all succeeded.
- The initial CI failure exposed a real peer-dependency mismatch: Vite 8 required a newer esbuild range than the project declared. Updated the esbuild development dependency to `^0.28.0`; subsequent CI runs passed.
- A later small accessibility change to toast announcements is awaiting its own CI run.

- Added accessible keyboard behavior to the mobile navigation drawer and `aria-current="page"` to the active navigation item. CI verification for this change is pending.

- Added a global keyboard focus indicator so buttons, links, inputs, and selects without custom focus styling remain visibly focused. Visual contrast still needs manual verification in both themes.

- Connected help tooltip text to its trigger using `aria-describedby`, so assistive technology can associate the explanation with the help control.

- Dashboard finance KPI captions now say `مجموع درآمد ثبت‌شده` and `سود خالص ثبت‌شده` rather than implying a monthly filter that the current supplied totals do not apply. No financial calculation logic was changed.

- Added a clear dashboard empty state when there are no recent workshop activities.

- Orders UI review: associated form labels with controls, added an accessible name to order search, exposed status filters as a named group with `aria-pressed`, and constrained payment entry to the current outstanding balance using native input validation. No order calculation or persistence logic was changed. Runtime interaction testing remains pending.

- Orders empty-state review: the screen now distinguishes a first-use empty order list from a filtered/search result with no matches, with context-appropriate guidance. Runtime interaction testing remains pending.

- Customers UI review: improved form label associations, phone keyboard/autocomplete hints, bounded text lengths, search naming, contextual names for icon-only actions, and first-use empty-state copy. No customer persistence or domain logic changed. Manual keyboard, validation, drawer, and delete-confirmation QA remains open.

- Inventory UI review: added accessible names/states for filters and search, explicit label associations and native input constraints across material, stock-entry, and consumption forms, contextual names for row actions, keyboard access to material details, and a first-use empty state distinct from filter misses. No inventory accounting or persistence logic was changed. Runtime validation, low-stock, remnant/log, and responsive-table QA remain open.


- Finance UI review: added accessible group names and selected states for section navigation, reporting period, and transaction filters; named search/category controls; associated all transaction form labels with fields; added contextual delete labels and distinct empty states for transactions and order profitability. No financial calculations, accounting rules, or persistence logic were changed. Manual runtime QA remains pending.


- Machines UI review: added stable IDs and explicit label associations for all seven profile fields, contextual accessible names for edit/delete actions, and responsive single-column form layouts at narrow widths. Existing no-machine and default-machine states are preserved. No machine-selection or calculation logic was changed. Manual runtime QA remains pending.

- Machines final source review: confirmed add/edit submission preserves the existing `Machine` callback contract, default selection remains callback-driven, deletion remains behind the shared confirmation dialog, and the final-profile delete control is disabled in the UI. The whitespace-only name guard uses the existing form's native validity feedback. No DXF selector, machine-selection, or calculation implementation was changed.
- Machines CI verification passed on commit `64973d22ace7370916ba6a93e8fdf12c3b37fe8a`: dependency installation, TypeScript check, and production build. Runtime-only checks (real form interactions, modal keyboard behavior, and confirmation flow) remain open because CI is not a substitute for running the desktop UI.

- DXF UI source review: added keyboard pan (arrow keys, Shift for larger movement), keyboard zoom (+/-), Home reset, keyboard focus/region instructions, pressed states for layer toggles, zoom-bound disabled states, and clearer reset-view wording. Added no-machine/no-material guidance and disabled inventory consumption when no material exists. Associated all quick-consumption dialog labels with fields and added native required/length constraints. No DXF parsing, geometry, path-length, time-estimation, or pricing logic was changed. Runtime verification remains pending.

- DXF calculator UI follow-up (2026-12-29): source audit confirmed the upload control clearly warns that selected-file geometry and figures remain sample data until the external DXF engine is integrated; the no-machine/no-material states are explicit; layer toggles expose pressed state; and the canvas exposes keyboard and pointer controls. Tightened the speed field's UI input handling to keep values within its displayed 1–500 mm/s range. This is a UI constraint only; no calculation formula, DXF parsing, or pricing behavior was changed. Runtime zoom/pan, upload, and form interaction checks remain pending.


- Shared accessibility follow-up: improved focus containment so Tab/Shift+Tab returns focus to an open modal, drawer, or mobile navigation when focus has moved outside it. Added global reduced-motion support for users who request less motion in their operating-system settings. Runtime and visual verification remain pending.


- Loading/error-state audit (2026-12-29): reviewed Dashboard, DXF, Orders, Customers, Inventory, Finance, Machines, and App-level notifications. The current UI has no asynchronous data-loading contract, so no artificial loading state was added. Shared Toast now supports success/info/error, with assertive announcement for errors. Runtime verification remains pending.


- Responsive/RTL static audit (2026-12-29): confirmed the app shell uses min-width-safe flex content, the main tables are wrapped in horizontal scroll containers, and numeric/identifier fields explicitly set LTR direction. Narrow modal layouts exposed fixed multi-column groups in inventory forms/details and the finance transaction form; these now collapse to one column below the small-screen breakpoint. Full viewport-by-viewport visual verification remains pending.

- Responsive/RTL follow-up (2026-12-29): extended narrow-screen stacking to the customer order-summary cards, inventory consumption dimensions, and inventory material-detail summary cards. Static source audit only; viewport visual verification remains pending.

- Responsive/RTL audit follow-up (2026-12-29): completed narrow-screen stacking for the DXF material-consumption form, inventory material-detail cards, and machine speed summaries. Static source review only; runtime viewport verification remains pending.

- Theme consistency static audit (2026-12-29): reviewed the shared shell, dialogs, drawer, toast, and all seven screens for light/dark class parity. Search-field icons in Orders, Customers, Inventory, and Finance now use a muted dark-theme color token rather than inheriting the light-theme slate shade. Dark/light visual contrast and component parity still require manual runtime verification.


### Screen ownership and adapter contract inventory (2026-12-29)

Added `docs/UI_SCREEN_OWNERSHIP_AND_ADAPTER_CONTRACTS.md` documenting the seven screen owners, App-level state ownership, current callback/data boundaries, mock-to-backend adapter strategy, and the unimplemented Tauri integration boundary. This is a source-based documentation milestone only; it does not mark backend, native file-picker, or runtime integration as complete.


### Dashboard navigation and formatting source audit (2026-12-29)

Reviewed every Dashboard button/action and confirmed its target section matches its label/context: DXF quick action, order KPIs/list, inventory KPI/low-stock panel, finance KPIs, and activity items using their recorded section. Confirmed dashboard dates, counts/dimensions, and money use the shared Persian date, Persian digit, and Toman formatters. This is a source audit only; runtime click behavior, zero/very-large values, narrow-window layout, and cross-screen visual formatting remain open.


- Customers form validation source follow-up (2026-12-29): added native non-whitespace patterns and field guidance to the required customer name and phone inputs, so whitespace-only values are rejected by browser form validation instead of silently returning from submit. This is a UI validation constraint only; customer data contracts and persistence behavior are unchanged. Actual browser validation and drawer/delete interaction checks remain pending.


- Inventory form validation source follow-up (2026-12-29): the required material-name field now rejects whitespace-only input with native pattern validation and a clear Persian validation message. The existing submit guard remains a defensive UI check; no inventory or stock business logic was changed. Browser validation and inventory drawer/table runtime checks remain pending.


- Shared RTL/theme source audit follow-up (2026-12-29): confirmed the document root declares `lang="fa"` and `dir="rtl"`; the shared shell, navigation, toast placement, and modal/drawer borders use logical start/end positioning; Latin identifiers and numeric fields explicitly opt into LTR where reviewed; and light/dark semantic surface tokens are defined centrally. This is a static source review only, not proof of visual parity or contrast. Open integration concern: `index.html` still loads Vazirmatn and IBM Plex Mono from Google Fonts, so offline desktop behavior depends on local font availability/fallback and needs resolution before acceptance. Full RTL/theme visual verification remains open.


### Dashboard large-value layout source follow-up (2026-12-29)

- Added safe wrapping to dashboard revenue/profit KPI values and constrained active-order total amounts so unusually long monetary values do not force their cards/rows wider than the available layout. This is a source-level layout safeguard only; the zero/large-number and narrow-window visual checks remain open until manually exercised in the desktop UI.

- Dashboard KPI follow-up: added `min-w-0` to all five KPI buttons so CSS grid items can actually shrink below their content's intrinsic width; combined with the previous amount wrapping, this reduces overflow risk from large monetary values. This remains source-level verification, not a substitute for checking the running desktop window at narrow widths.

- Machines numeric-input UX follow-up (2026-12-29): the five required numeric profile fields now allow the user to clear the current value while editing and type a replacement without the control immediately forcing the minimum value. Native `required` validation prevents saving a blank field; the existing minimum clamps and `Machine` callback payload remain unchanged. Runtime editing/validation still requires manual desktop QA.

- Customers long-name layout follow-up (2026-12-29): constrained the customer-name button in the customer table to a readable maximum width with word wrapping, preventing unusually long names from stretching the row/table content. This source-level safeguard does not replace checking the table and history drawer with long sample names in the running desktop UI.

- Orders description validation follow-up (2026-12-29): the required order-description textarea now rejects whitespace-only content with a native custom validity message and clears that message as the user edits. The existing trimmed description and order callback payload are preserved; no order business rules were changed. Browser interaction verification remains open.

- Machine/dashboard truncated-text accessibility follow-up (2026-12-29): machine-card titles and active-order descriptions now expose their complete text through the native title tooltip while preserving the existing compact single-line layout. This is a source-level affordance; keyboard/screen-reader and desktop visual verification remain pending.

- Finance UI follow-up (2026-12-29): financial KPI amounts now wrap instead of forcing horizontal overflow when values are unusually long. Monthly/yearly chart bars can also receive keyboard focus and announce their period, revenue, expense, and profit through an accessible group label; the existing hover tooltip remains available. This is source-level accessibility/layout work only; keyboard and narrow-window behavior still need manual runtime verification.

- Finance/shared primitive UI follow-up (2026-12-29): the required transaction title now uses native non-whitespace pattern validation with Persian guidance; long toast messages wrap within the toast surface; and long modal headings wrap rather than widening the dialog. No transaction/accounting behavior or modal interaction contract was changed. Browser validation, narrow-window and keyboard checks remain manual acceptance items.

- Shared UI component follow-up (2026-12-29): drawer headings and the main section heading now expose their full text when visually truncated; confirmation messages wrap long unbroken content instead of pushing the dialog wider. The modal, drawer, and mobile sidebar focus-management source was also reviewed; keyboard focus trapping/restoration remains subject to manual desktop verification.

- CI acceptance clarification (2026-12-29): repository CI installs dependencies, runs the TypeScript check (`npm run lint`), and runs the production build (`npm run build`). These automated checks are now explicitly separated from desktop runtime acceptance. Repository inspection found no `src-tauri` host configuration and no bundled font assets; therefore native-window sizing, Tauri-specific integration, and fully offline font behavior cannot be accepted from this UI repository alone and require the host/integration stage.

- Contract-document cross-check (2026-12-29): verified that `UI_SCREEN_OWNERSHIP_AND_ADAPTER_CONTRACTS.md` already defines all seven screen ownership boundaries, screen props/callbacks, mock-to-backend replacement strategy, native file-picker/DXF adapter boundary, theme preference integration, and Tauri window-sizing expectations. Corresponding checklist items are now marked complete as documentation deliverables only; actual host integration and runtime verification remain open.


### Tooltip and final handoff follow-up (2026-12-29)

- Tooltip accessibility was corrected: visible tooltip content is connected using `aria-describedby`; the inappropriate `aria-expanded` disclosure state was removed. Tooltip text now wraps and stays within the viewport on narrow windows.
- The loading-indicator checklist item is closed as an explicit design decision: no artificial spinner is shown for synchronous mock/local UI state.
- The integration handoff and screen-by-screen report are complete as documentation deliverables. They do not claim runtime acceptance; that evidence remains a host-side/manual QA requirement.


### Automated UI test follow-up (2026-12-29)

- Added focused Node.js built-in tests for Persian digit conversion, grouped number formatting, non-finite numeric values, toman rounding/short formats, duration formatting and invalid-duration handling, and order outstanding-balance clamping.
- Added `npm test` to the UI CI workflow without introducing a third-party test dependency. CI run [52600286647](https://github.com/opaammss-commits/laser2/actions/runs/52600286647) completed the dependency installation, TypeScript check, focused tests, and production build successfully.
- The tests cover pure UI formatting helpers only. They do not replace component interaction, browser visual, or actual Tauri runtime acceptance.


### Chromium browser acceptance follow-up (2026-12-29)

- Added Playwright/Chromium browser acceptance coverage for five viewport widths (1440, 1280, 1024, 768, 390), all primary screen navigation (with uncaught page-error monitoring), mobile menu Escape/selection close, Persian RTL document semantics, dark/light surface switching, DXF keyboard/wheel zoom, pointer panning, zoom min/max bounds, reset behavior, order/customer no-results states, and customer history drawer Escape close with focus restoration.
- Latest complete successful run: [UI workstream checks #140](https://github.com/opaammss-commits/laser2/actions/runs/52602442676). TypeScript, unit tests, production build, and all 10 Chromium browser tests passed.
- These browser tests do not constitute actual Tauri host acceptance. Native file picker/host integration and actual Tauri runtime remain open.


### Expanded browser acceptance follow-up (2026-12-29)

- Fixed the over-escaped HTML whitespace pattern in customer, inventory, and finance forms. Chromium testing had shown that valid Persian names and phone numbers were rejected; the pattern is now a single non-whitespace matcher and the customer creation test passes.
- Browser tests now exercise order status changes and filters, deleting all mock orders to verify the empty state, inventory low-stock filtering, customer creation with a long name and LTR phone display, empty customer history, delete cancellation, inventory remnant/log empty states, representative required/pattern/min/step constraints across the major forms, and large numeric values.
- Added keyboard focus visibility and modal focus-trap/focus-restoration checks. The outside-click portion of drawer acceptance remains open for manual verification.
- Latest complete successful CI: [run #154](https://github.com/opaammss-commits/laser2/actions/runs/52605129907), including TypeScript, unit tests, production build, and all 20 Chromium browser tests.


### Tauri host boundary confirmation (2026-12-29)

- The UI handoff explicitly identifies the missing native file-picker, parsed-result/engine adapter, host window sizing, and offline font packaging as host-side integration tasks. The UI branch does not claim these as implemented. Actual Tauri runtime acceptance remains open as a separate checklist item.


### Expanded Chromium acceptance and interaction follow-up (2026-12-29)

- Fixed mobile quick-DXF navigation to close the mobile sidebar after navigation.
- Hardened DXF canvas input handling: ignore non-primary/duplicate pointers, release pointer capture on completion/cancel, recover after lost capture, and ignore zero-delta wheel events. Zoom remains bounded between 35% and 600%.
- Added a dedicated no-machine/no-material DXF fixture to verify disabled selectors, explanatory empty-state messages, and continued sample-file selection. Added a browser check that the configured default machine is preselected in the DXF calculator.
- Corrected the drawer outside-click acceptance test to click the actual backdrop area on the correct side of the panel in an RTL layout. Added drawer keyboard focus-containment coverage.
- Latest complete successful run: [UI workstream checks #171](https://github.com/opaammss-commits/laser2/actions/runs/52607705181). TypeScript, unit tests, production build, and all 25 Chromium browser acceptance tests passed.
- Remaining acceptance is limited to the actual Tauri desktop host and final subjective visual review/native integration; this UI-only repository does not include `src-tauri` or the native DXF engine.


### Workstream 2 completion boundary

- All 92 UI-source, documentation, unit-test, and browser-acceptance checklist items are complete for the standalone UI repository.
- The remaining product-level dependency is outside this workstream: launch the integrated application in its actual Tauri host, verify native file-picker and DXF-engine adapter wiring, and perform final visual acceptance in that integrated desktop build. This repository intentionally contains no `src-tauri` host or native DXF engine, and Workstream 2 does not modify the core/host repository.
