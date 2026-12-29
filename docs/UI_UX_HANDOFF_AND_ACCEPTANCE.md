# LaserCalc UI/UX Workstream 2 — Handoff and Acceptance Status

Branch: `ui/complete-workstream-2`
Scope: React presentation and interaction layer only.
Status: Source implementation and automated type/build checks are available; desktop runtime acceptance is pending.

## Screen-by-screen handoff

| Screen | Component | Source-level status | Runtime acceptance |
|---|---|---|---|
| Dashboard | `DashboardView` | KPI and long-value layout refinements; navigation callback contract documented. | Pending |
| DXF calculator | `DxfCalculatorView` | UI inputs and display boundary documented; no DXF parsing, geometry, or estimate engine changes. | Pending host/file-picker integration |
| Orders | `OrdersView` | Form constraints, empty-customer handling, accessible actions and long-content handling reviewed. | Pending |
| Customers | `CustomersView` | Field validation, long-name handling, search/drawer contract reviewed. | Pending |
| Inventory | `InventoryView` | Material validation and stock/consumption presentation reviewed. | Pending |
| Finance | `FinanceView` | Transaction title validation, KPI wrapping, chart keyboard access reviewed. | Pending |
| Machines | `MachinesView` | Numeric input editing and card-title access reviewed. | Pending |

## Shared UI

- Modal and Drawer: Escape close, Tab containment, focus restoration, and programmatic focus containment implemented at source level.
- Mobile Sidebar: Escape close, Tab containment, focus restoration, and programmatic focus containment implemented at source level.
- Toast, confirmation dialog, modal/drawer titles: long-content wrapping or full-title access improvements recorded.
- RTL and dark/light theme: source-level review recorded; visual parity still needs runtime verification.
- Reduced-motion preference and visible keyboard focus styles are present in shared CSS.

## Automated verification

The repository CI workflow runs dependency installation, TypeScript checking (`npm run lint`), focused Node.js tests (`npm test`), production build (`npm run build`), and Playwright/Chromium browser acceptance (`npm run test:e2e`). Browser coverage includes five viewport widths, all primary screens in both themes, RTL semantics, heading contrast, mobile menu and modal keyboard behavior, DXF zoom/pan controls and bounds, order status/filter/no-orders flows, customer create/delete/empty-history flows, LTR phone display, inventory low-stock/remnant/log states, and representative validation constraints across the major forms. Latest complete successful run: [UI checks #154](https://github.com/opaammss-commits/laser2/actions/runs/52605129907) with all 20 Chromium tests passing.

## Integration boundary and limitations

- The UI currently uses mock in-memory records; it is not connected to persistent backend storage.
- The DXF screen's native Tauri file picker, parsed result adapter, and engine integration are not implemented in this UI repository.
- No `src-tauri` host configuration is present in this branch; minimum window size and native runtime behavior must be accepted in the host project.
- Theme persistence currently uses browser local storage; a host adapter may replace it.
- Fonts are referenced remotely in `index.html`; offline font packaging must be handled and verified in the final desktop host.
- No manual Tauri runtime, narrow-window visual, or end-to-end screen acceptance is claimed here.

## Known limitations and QA evidence

- No actual Tauri host or native runtime is included in this repository; native file picker, host window sizing, offline font packaging, and desktop acceptance remain unverified.
- Browser-level acceptance is configured with Playwright/Chromium. It covers the primary screens in both themes, five viewport widths, DXF controls, form validation, filters, empty states, deletion confirmation, customer history, keyboard focus, and LTR/RTL field presentation. Drawer outside-click behavior and full visual regression remain manual acceptance items.
- CI evidence is available in [run #140](https://github.com/opaammss-commits/laser2/actions/runs/52602442676): dependency installation, TypeScript check, focused tests, production build, and all 10 browser acceptance tests passed.

## Acceptance still required

1. Run the application inside the actual Tauri host at supported desktop dimensions.
2. Verify narrow-window behavior, overflow, RTL, mixed Persian/Latin/numeric fields, and both themes.
3. Exercise every screen's primary actions, forms, empty states, dialogs, drawers, and keyboard navigation.
4. Verify native DXF file selection and the agreed UI adapter contract once the host/engine integration is available.
5. Record screenshots or reproducible evidence for any remaining visual defects, then update the completion checklist.

## Ownership

This handoff covers Workstream 2 — UI/UX only. It does not certify or modify the DXF engine, management/finance domain logic, security, or Windows release pipeline.


### Expanded browser acceptance evidence (2026-12-29)

- Corrected over-escaped whitespace patterns in customer, inventory, and finance forms after browser testing revealed valid non-empty values were rejected.
- Added long-content, numeric-boundary, status/filter, no-orders, low-stock, empty history/remnant/log, and keyboard focus checks.
- Latest successful run [#154](https://github.com/opaammss-commits/laser2/actions/runs/52605129907) passed TypeScript, unit tests, production build, and all 20 Chromium tests.
- Remaining acceptance is limited to actual Tauri host/runtime, host integration, no-machine runtime state, full manual primary-action walkthrough, outside-click behavior across every overlay, and full visual review.


## Expanded browser acceptance evidence (2026-12-29)

- The browser suite now contains 25 Chromium tests covering all primary screens, five viewport widths, RTL semantics, theme switching and a contrast check, overflow, DXF keyboard/wheel zoom and pointer pan bounds, empty-machine/material DXF states, default machine selection, sample selector changes, form constraints, empty search/list states, destructive confirmation cancellation, order status/filter behavior, long customer/material content, modal/drawer focus containment and restoration, Escape close, and backdrop dismissal.
- Latest complete successful CI: [run #171](https://github.com/opaammss-commits/laser2/actions/runs/52607705181). Dependency installation, TypeScript, utility tests, production build, and all 25 browser tests passed.
- The mobile quick-DXF action now also closes the mobile navigation. DXF canvas pointer tracking ignores non-primary pointers, explicitly releases capture, and resets safely after lost capture or cancellation.
- Browser tests do not replace the final actual Tauri host launch, native file picker/engine adapter validation, or subjective visual inspection at practical desktop sizes. Those are the only remaining acceptance activities.
