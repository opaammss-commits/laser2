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

The repository CI workflow runs dependency installation, TypeScript checking (`npm run lint`), focused Node.js tests (`npm test`), production build (`npm run build`), and Playwright/Chromium browser acceptance (`npm run test:e2e`). Browser coverage includes five viewport widths, all primary navigation screens, mobile menu behavior, RTL/theme semantics, DXF zoom/pan controls and bounds, search empty states, and customer drawer Escape/focus restoration. Latest complete successful run: [UI checks #140](https://github.com/opaammss-commits/laser2/actions/runs/52602442676).

## Integration boundary and limitations

- The UI currently uses mock in-memory records; it is not connected to persistent backend storage.
- The DXF screen's native Tauri file picker, parsed result adapter, and engine integration are not implemented in this UI repository.
- No `src-tauri` host configuration is present in this branch; minimum window size and native runtime behavior must be accepted in the host project.
- Theme persistence currently uses browser local storage; a host adapter may replace it.
- Fonts are referenced remotely in `index.html`; offline font packaging must be handled and verified in the final desktop host.
- No manual Tauri runtime, narrow-window visual, or end-to-end screen acceptance is claimed here.

## Known limitations and QA evidence

- No actual Tauri host or native runtime is included in this repository; native file picker, host window sizing, offline font packaging, and desktop acceptance remain unverified.
- Browser-level acceptance is now configured with Playwright/Chromium. It exercises the primary navigation, responsive overflow, mobile menu, theme/RTL basics, DXF controls, search empty states, and customer drawer keyboard close/focus restoration. It does not cover every form/confirmation or visual detail.
- CI evidence is available in [run #140](https://github.com/opaammss-commits/laser2/actions/runs/52602442676): dependency installation, TypeScript check, focused tests, production build, and all 10 browser acceptance tests passed.

## Acceptance still required

1. Run the application inside the actual Tauri host at supported desktop dimensions.
2. Verify narrow-window behavior, overflow, RTL, mixed Persian/Latin/numeric fields, and both themes.
3. Exercise every screen's primary actions, forms, empty states, dialogs, drawers, and keyboard navigation.
4. Verify native DXF file selection and the agreed UI adapter contract once the host/engine integration is available.
5. Record screenshots or reproducible evidence for any remaining visual defects, then update the completion checklist.

## Ownership

This handoff covers Workstream 2 — UI/UX only. It does not certify or modify the DXF engine, management/finance domain logic, security, or Windows release pipeline.
