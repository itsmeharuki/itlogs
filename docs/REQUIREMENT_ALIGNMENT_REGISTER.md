# ITLOGS — Requirement Alignment Register

Version 1.0 · 2026-12-04 · branch `fix/itlogs-policy-remediation`
Baseline commit reviewed: `04fdff7` (`main`)

## Evidence basis and limitations

- **Source of truth used:** the checked-out repository. Implementation facts
  below come from reading the code, not from the QA spreadsheet.
- **Missing reference materials.** The package's `references/` and
  `reference_text/` directories are **not present** in this checkout (no
  `.docx` files exist anywhere in the repository). The RTM, Test Plan, User
  Manual, Code Module Documentation, System Design Document and the
  `ITLogs_QA_Test_Cases_Completed (1).docx` baseline were therefore unavailable.
  Exact case-level mapping of the 314 original cases and document revision
  could not be performed and is recorded as blocked, not as done.
- **No PHP runtime in this environment.** `php`, `composer` (as a runtime) and
  `docker` are unavailable, so migrations and Pest tests could not be executed
  here. Everything below marked *Implemented* means code and tests were written
  and reviewed, **not** that a green test run exists.
- **Status vocabulary:** Implemented (code + tests written, not executed) ·
  Partial · Not implemented · Blocked (external dependency) · Pre-existing
  (present before this branch, not re-verified).

## Register

| ID | Requirement intent | Prior gap (Appendix A) | Change on this branch (paths / symbols) | Status |
|---|---|---|---|---|
| F01 | Per-session OTP, account status, scoped account management, protected URLs, logout | OTP bypassed for verified email; no Principal account controls | `LoginResponse`, `EnsureLoginOtpVerified`, `OtpVerificationController`, `OtpService` (cooldown/lockout/session binding), `EnsureAccountIsActive`, `LogoutAllSessionsController`; migration `2026_12_04_000001` | Partial — OTP/suspension done; farm-scoped invite/create UI not built |
| F02 | UUID batch ID, tray-based egg count, validation | QA assumed manual ID/count; source is automatic | No change needed: `CreateEggBatchAction`, `StoreBatchRequest`, `EggBatch::EGGS_PER_TRAY` | Pre-existing; tests exist but unexecuted |
| F03 | Automatic QR label after successful registration | Separate button assumption | Unchanged: `QrCodeGeneratorService`, `farm/batch-label.tsx` | Pre-existing; not re-verified |
| F04 | Real ledger verification, retry, tamper detection | Mock/live switch; no receipts attached | Unchanged: `RealBesuBlockchainService` / `MockBesuBlockchainService`, `DynamicHashService` | Blocked — no Besu node or artifact in this environment |
| F05 | Chronological origin/distribution/retail tracking | — | Unchanged: `HistoryController`, `custody_logs` | Pre-existing; not re-verified |
| F06 | QR/manual lookup, invalid codes, permissions, read-only public access | `ConsumerController::lookup()` had **no route** | Added `GET /lookup` and rate-limited `POST /lookup` (`ConsumerController::find`), manual entry form in `consumer/lookup.tsx` | Implemented (unexecuted) |
| F07 | Handling/location/condition updates as new events | No standalone location/status workflow | Not changed; `CustodyLog` records transport metrics only | Not implemented |
| F08 | QR custody, partial transfers, discrepancy handling | No manual adjustment module | `InventoryAdjustmentService`, `InventoryAdjustmentController`, `StoreInventoryAdjustmentRequest`, `inventory_adjustments` migration, `inventory/adjustments.tsx` | Partial — adjustments added; explicit dispatch initiation not added |
| F09 | QR signature/integrity validation, invalid codes | Copied codes return same record | Unchanged: `QrCodeGeneratorService::verify`, `ConsumerController` verification payload | Pre-existing; physical-authenticity limit remains documented |
| F10 | Role-scoped reports, filters, totals | No separate report types / retailer route | Unchanged: `InventoryReportService`, CSV + print | Partial — CSV works; native Excel/PDF absent |
| F11 | Notification policy, low-stock, dedupe | Low-stock not established | Threshold only in `config/policies.php`; no new notification delivery | Not implemented |
| F12 | Full scoped read-only audit with old/new values | Custody trail is not an audit trail | `AuditLog`, `AuditLogger`, `EggBatchObserver`, `AuditLogController`, `audit_logs` migration, `audit/index.tsx`, `farm.audit.index` | Partial — batch + adjustment + denied-adjustment events captured; account/transfer/handling/blockchain events not yet wired |
| F13 | Four roles, record ownership, Principal is farm owner | No Principal-admin role | Roles pre-existing (`EnsureUserRole`, `Gate::define('farm-batch')`); no global admin introduced | Partial — farm-membership scoping and Principal user management not built |
| F14 | Exact 3-month inactivity, boundary, OTP re-auth | Timeout not established | `EnforceInactivityTimeout`, `users.last_activity_at`; tests `InactivityTimeoutTest` | Implemented (unexecuted) |
| O01 | Responsive across devices/browsers | No compatibility evidence | Pages use existing responsive layout | Pre-existing; not verified |
| O02 | Multi-user / same-account concurrency, integrity | Same-account policy unknown | Multi-session allowed; `logout-all`; locked transactions in adjustment service | Partial — load/concurrency not executed |
| O03 | Farm information CRUD/search, reuse during minting | No master-record selection | Not changed | Not implemented |
| O04 | Downloadable Excel and PDF exports | Native export not established | CSV + browser print only | Not implemented |
| O05 | Verify client devices/browsers/equipment | Not supplied | — | Blocked — no client evidence |
| P01–P06 | Performance and concurrency targets with measurements | No raw timing/logs | No measurement performed; no runtime available | Blocked / Not Verified |
| S01 | Mandatory auth on protected functions with public QR exception | Public exception confirmed | All protected groups now also run `account.active`, `inactivity`, `otp.session`; public trace/lookup remain guest-accessible | Implemented (unexecuted) |
| S02 | Authorized signed adjustments with reasons | Not established | `InventoryAdjustmentService`, `StoreInventoryAdjustmentRequest` | Implemented (unexecuted) |
| S03 | Hashing, CSRF, XSS/SQLi, safe errors, cookies, rate limits | Mostly pre-existing | OTP/login/registration throttles pre-existing; public lookup throttled; generic suspended-account error | Partial — cookie flags/HTTPS depend on deployment config |
| S04 | Audit farm changes, actor, record, old/new, immutable | No general CRUD audit | `AuditLog` migration + `AuditLogger`; no write/delete routes | Partial — see F12 |
| CP01 | Privacy protection + authorized legal review | Cannot certify from code | `privacy.tsx` pre-existing; no legal review evidence | Blocked |
| CP02 | Explicit consent, default unchecked, server enforcement, timestamp/version | Full enforcement not established | `CreateNewUser` enforces `accepted` + stores `privacy_consented_at`; `register.tsx` checkbox | Partial — no versioned consent history |
| CP03 | Collect only necessary data; document purpose | — | Not changed; no field-purpose document | Not implemented |
| CP04 | Own profile view/edit, cross-user protection, reverify sensitive changes | — | Pre-existing `Settings\ProfileController`; no re-verification step added | Partial |
| CP05 | Farm terminology/units/date formats, usability evidence | Stakeholder confirmation missing | Terminology pre-existing | Blocked — no client confirmation |
| CP06 | Match client logbook/processes/regulatory checklist | Materials not supplied | — | Blocked |

## Requirements completed on this branch (code written)

| Area | Files |
|---|---|
| Policy configuration + page | `config/policies.php`, `SystemPolicyController`, `resources/js/pages/system-policies.tsx`, `routes/web.php` |
| Session OTP | `LoginResponse`, `OtpVerificationController`, `OtpService`, `OtpCode`, `EnsureLoginOtpVerified`, `bootstrap/app.php`, `resources/js/pages/auth/verify-otp.tsx` |
| Account status / inactivity | `EnsureAccountIsActive`, `EnforceInactivityTimeout`, `UserSessions`, `User`, `LogoutAllSessionsController`, `routes/settings.php`, `settings/security.tsx` |
| Public lookup | `ConsumerController::find`, `routes/web.php`, `resources/js/pages/consumer/lookup.tsx` |
| Audit trail | `AuditLog`, `AuditLogger`, `EggBatchObserver`, `AuditLogController`, `resources/js/pages/audit/index.tsx`, `AppServiceProvider` |
| Stock adjustments | `InventoryAdjustment`, `InventoryAdjustmentService`, `InventoryAdjustmentController`, `StoreInventoryAdjustmentRequest`, `resources/js/pages/inventory/adjustments.tsx` |
| Navigation | `resources/js/components/layout/app-sidebar.tsx` |

## Migrations added

1. `2026_12_04_000001_add_account_policy_columns` — `users.account_status`,
   `suspended_at`, `suspension_reason`, `last_activity_at`;
   `otp_codes.session_id`.
2. `2026_12_04_000002_create_audit_logs_table` — append-only audit log.
3. `2026_12_04_000003_create_inventory_adjustments_table` — signed adjustments
   with idempotency unique index.

All three add nullable/defaulted columns or new tables; none drops or rewrites
existing production data.

## Explicitly not done / not claimed

- No live Besu transaction, receipt or hash was produced or verified.
- No PHP test suite or migration was executed (no runtime here).
- No original RTM/QA baseline file was read; the 314-case mapping is untouched.
- No client, legal, adviser, usability or device evidence exists.
- No "Verified" status is claimed for any requirement on this branch.
