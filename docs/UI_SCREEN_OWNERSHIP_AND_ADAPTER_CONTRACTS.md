# UI Screen Ownership and Adapter Contracts

This document describes the current UI boundary on `ui/complete-workstream-2`.
It records the existing React component contracts; it does not implement backend,
DXF-engine, finance-domain, or Tauri commands.

## Ownership

| Screen | Component | Owns locally | Receives from App |
|---|---|---|---|
| Dashboard | `DashboardView` | Derived display lists | orders, customers, materials, revenue/profit summaries, activities, navigation |
| DXF | `DxfCalculatorView` | Selected sample/file presentation, visible layers, estimate inputs, consumption dialog | machines, materials, consumption callback, order-prefill callback, notification |
| Orders | `OrdersView` | Search/filter/sort, order form, payment and delete dialogs | orders, customers, order/payment/status/delete callbacks, optional DXF prefill |
| Customers | `CustomersView` | Search, edit form, selected-customer drawer, delete dialog | customers, orders, save/delete callbacks |
| Inventory | `InventoryView` | Search/filters, material/stock/consumption forms, detail drawer | materials, consumption logs, save/stock/consume/delete callbacks |
| Finance | `FinanceView` | Tabs, report period, transaction filters and forms | transactions, orders, customers, add/delete callbacks |
| Machines | `MachinesView` | Machine form and delete confirmation | machines, save/default/delete callbacks |

## Shared application boundary

- `App.tsx` owns the active screen, theme, mobile navigation state, toast
  notifications, and current in-memory domain collections.
- `src/data/mockData.ts` provides initial sample records. These are fixtures,
  not a persistence layer.
- Screen components receive data through props and report user intent through
  callbacks. They should not import or mutate application collections directly.
- `src/types/lasercalc.ts` is the shared domain-type source. Keep adapter
  mappings at the application boundary rather than embedding backend formats
  in screen components.
- `src/utils/formatters.ts` owns shared Persian date, digit, number, and Toman
  presentation helpers.

## Screen callback contracts

- Dashboard: `onNavigate(section: NavSection)`.
- DXF: `onRecordConsumption({ materialId, widthCm, heightCm, wastePercent, note })`;
  `onCreateOrderFromCalc({ description, totalAmount, laserServiceCost })`;
  `onNotify(message, tone?)`.
- Orders: `onSaveOrder(order)`, `onUpdateStatus(orderId, status)`,
  `onRecordPayment(orderId, amount, note)`, `onDeleteOrder(orderId)`,
  optional `onClearPrefill()`.
- Customers: `onSaveCustomer(customer)`, `onDeleteCustomer(customerId)`.
- Inventory: `onSaveMaterial(item)`, `onAddStock(materialId, count, note)`,
  `onRecordConsumption({ materialId, widthCm, heightCm, wastePercent, note })`,
  `onDeleteMaterial(materialId)`.
- Finance: `onAddTransaction(transaction)`, `onDeleteTransaction(transactionId)`.
- Machines: `onSaveMachine(machine)`, `onSetDefault(machineId)`,
  `onDeleteMachine(machineId)`.

The exact TypeScript payload types remain authoritative in each screen's
`*ViewProps` interface and `src/types/lasercalc.ts`; this summary is not a
replacement for compile-time types.

## Mock-to-backend adapter plan

1. Keep each screen's existing props and callback API stable where practical.
2. Replace `INITIAL_*` fixture initialization and App-owned in-memory mutations
   with a typed repository/service adapter when persistence is supplied.
3. Map backend records to `src/types/lasercalc.ts` at that adapter boundary.
4. Expose asynchronous loading/error state only when real asynchronous
   operations exist; do not add fake loading indicators to synchronous mocks.
5. Keep optimistic updates, retries, and conflict handling in the adapter or
   application layer, not inside presentation components.
6. Preserve callback semantics for create/update/delete/status/payment actions;
   propagate failures to the shared notification surface instead of silently
   presenting success.

## Tauri integration boundary (not implemented here)

- The current UI is React and uses browser file-input interaction in the DXF
  screen. A native Tauri file picker is a future adapter replacement, not
  currently connected or runtime-verified.
- No Tauri command names, Rust payloads, database schema, or DXF engine API are
  assumed by this document.
- The eventual file adapter should return a typed file reference/metadata and
  parsed DXF result through an explicit interface; the UI should not own file
  system paths or DXF parsing.
- Theme preference currently uses browser local storage. A Tauri persistence
  adapter may replace it while retaining the same dark/light UI state contract.
- Desktop window sizing and minimum dimensions must be defined and verified
  in the Tauri host configuration; this UI-only branch does not claim that
  host configuration is complete.

## Verification status

This is a source-based contract inventory. It does not claim successful
runtime integration, real backend persistence, native file selection, or
manual visual QA. Those remain separate acceptance items in
`UI_UX_COMPLETION_CHECKLIST.md`.
