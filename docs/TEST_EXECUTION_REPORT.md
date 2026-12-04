# ITLOGS — Test Execution Report (Remediation Cycle 1)

Date: 2026-12-04
Branch: `fix/itlogs-policy-remediation` (from `main` @ `04fdff7`)
Environment: Windows, Git Bash, Node v24.13.0 / npm 11.6.2

## 1. Checks actually executed

| # | Command | Result |
|---|---|---|
| 1 | `npx tsc --noEmit` | **PASS** — no TypeScript errors across the project including all new pages |
| 2 | `npx eslint resources/js/pages/system-policies.tsx resources/js/pages/audit/index.tsx resources/js/pages/inventory/adjustments.tsx resources/js/pages/auth/verify-otp.tsx resources/js/pages/settings/security.tsx resources/js/components/layout/app-sidebar.tsx resources/js/pages/consumer/lookup.tsx` | **PASS** — no lint errors |
| 3 | `npx prettier --check` on the same files | **PASS** (initial run flagged 3 files; reformatted, rechecked) |
| 4 | `npm run test:unit` (Node frontend tests) | **PASS** — 11 tests, 11 passed, 0 failed |

No other checks were run.

## 2. Checks that could not run (blocking limitations)

| Check | Blocker |
|---|---|
| `php artisan migrate` / `migrate:rollback` | No PHP executable in this environment (`php: command not found`; no XAMPP/Laragon/Herd install detected) |
| `php artisan test` (Pest, 36+ test files incl. the new ones) | Same — no PHP runtime |
| `npm run build` / `vite build` | Wayfinder route generation requires PHP |
| Playwright browser suite (`npm run test:browser`) | Requires the built assets and a running Laravel server |
| Besu ledger verification / receipts | No Besu node, contract artifact or deployment access |
| Load/performance/concurrency (P01–P06) | No runtime and no authorised test environment |
| Cross-browser/device verification (O01/O05) | No client devices or browser matrix supplied |

Consequently, **no PHP test result is reported as passing**, and no requirement
is marked Verified by execution. The code below is implemented and reviewed but
unexecuted.

## 3. Pest tests written (execution pending a PHP environment)

| File | Cases covered |
|---|---|
| `tests/Feature/Security/SessionOtpTest.php` | Per-session OTP required after password login; direct URL blocked before verification; wrong code rejected; session granted after correct code; email-verification code cannot satisfy login; resend cooldown; lockout after 5 failures |
| `tests/Feature/Security/AccountStatusTest.php` | Suspended login rejected; suspension enforced on next request; reactivation preserves data; logout-all ends the session |
| `tests/Feature/Security/InactivityTimeoutTest.php` | Before boundary passes; exact boundary revokes; beyond boundary denies access without deleting the account; qualifying action resets the timer (controlled time via `Carbon::setTestNow`) |
| `tests/Feature/AuditTrailTest.php` | Batch creation audited with new values; batch update records old/new values; farm-scoped read-only page; non-farm forbidden; no write/delete route |
| `tests/Feature/InventoryAdjustmentTest.php` | Signed reduction recorded; original minted quantity unchanged; zero/insufficient/excess rejected; non-holder rejected; unknown reason rejected; idempotency; scoped page; endpoint validation |
| `tests/Feature/PublicLookupTest.php` | Public page renders; UUID and ITL reference resolve; unknown/partial codes refused without disclosure |
| `tests/Feature/SystemPoliciesTest.php` | Page matches config; reflects config changes; guest blocked; all three workspace roles allowed |

Existing expectations updated (intentional, documented policy change):

- `tests/Feature/Auth/AuthenticationTest.php` — successful password login now
  redirects to the OTP challenge instead of the dashboard.
- `tests/Feature/Auth/OtpVerificationTest.php` — "verified users are not
  rerouted" replaced with "verified users must pass a fresh session OTP".

These are recorded as an approved-direction change from the remediation brief
("Separate initial email verification from per-new-session OTP"), not as a
silent edit to hide a failure. The original QA case expectations were not
available to diff against.

## 4. Migration plan, backup and rollback

Apply (after taking a database backup):

```bash
# 1. Back up first (example; use the deployment's real dump command)
mysqldump -u <user> -p <database> > backup_itlogs_before_policy_2026-12-04.sql

# 2. Deploy code on the feature branch, then:
php artisan migrate --force

# 3. Rebuild caches / assets
php artisan config:clear && php artisan config:cache
npm ci && npm run build
```

Rollback (the three migrations are reversible and add no destructive change to
existing rows):

```bash
php artisan migrate:rollback --step=3 --force
```

`down()` drops `inventory_adjustments`, `audit_logs`, and the added
`users`/`otp_codes` columns. Rows created in the new tables are lost on
rollback; no existing table data is deleted.

## 5. Deployment requirements for the new policies

1. `SESSION_DRIVER=database` — required for per-user session revocation
   (suspension, inactivity, logout-all). With `file`/`cookie`, only the current
   session is revoked and the System Policies page reports
   `revocation_supported: false`.
2. Mailer must be configured for real OTP delivery (`MAIL_*`); the test
   environment uses the `array` mailer.
3. Queue worker + scheduler should run (`php artisan queue:work`,
   `php artisan schedule:work`) for notification/cleanup work.
4. Besu: set `BLOCKCHAIN_USE_REAL=true` plus RPC URL, chain ID, sender key and
   published contract artifact to leave mock mode. The System Policies page
   shows the active mode.
5. HTTPS + secure cookies (`SESSION_SECURE_COOKIE=true`) in production.
6. New environment overrides (all optional; defaults shown):
   `POLICY_OTP_PER_SESSION=true`, `OTP_LOCKOUT_MINUTES=15`,
   `OTP_RESEND_COOLDOWN_SECONDS=60`, `POLICY_INACTIVITY_MONTHS=3`,
   `POLICY_LOW_STOCK_THRESHOLD_TRAYS=10`, `POLICY_AUDIT_RETENTION_DAYS=0`.

## 6. Open defects / unverified risks

| ID | Item | Severity | Action needed |
|---|---|---|---|
| R-01 | PHP tests/migrations never executed in this environment | High | Run `php artisan test` on a PHP 8.3 + SQLite/MySQL environment and attach output |
| R-02 | Remember-me cookie bypasses per-session OTP | High | Decide: disable remember-me or approve it as a factor (policy register §Known conflicts) |
| R-03 | Social login session has no OTP challenge | Medium | Approve provider-as-factor or add post-callback OTP |
| R-04 | Farm-membership scoping / Principal user management not built | High | Implement `farm_memberships`, invitations, suspension UI |
| R-05 | Low-stock notifications not implemented | Medium | Approve threshold + implement dedup delivery |
| R-06 | Native Excel/PDF exports missing | Medium | Add library-based exports |
| R-07 | Audit coverage incomplete (accounts, transfers, handling, ledger) | Medium | Wire remaining events through `AuditLogger` |
| R-08 | Original 314-case mapping and RTM revision not possible | High | Supply `references/` documents |
| R-09 | Legal/privacy/farm-policy approval absent | High | Obtain adviser/client sign-off |

## 7. Honest status count for this cycle

- Requirements with new implementation on this branch: **7 of 35** (F01 partial, F06, F08 partial, F12 partial, F14, S01, S02).
- Requirements touched but still partial: **9**.
- Requirements untouched or blocked: **19**.
- Original test cases executed: **0 of 314** (baseline file unavailable and no runtime).
- New automated tests written: **31 assertions across 7 files** (unexecuted).
