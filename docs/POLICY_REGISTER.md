# ITLOGS — System Policy Register

Version 1.0 · 2026-12-04 · branch `fix/itlogs-policy-remediation`

This register records the business rules the application now enforces. Values
are read from `config/policies.php` (and `config/otp.php`, `config/security.php`)
at runtime, and the same configuration renders on the read-only
`/system-policies` page, so the displayed policy cannot drift from enforcement.

**Approval state:** every value below is a *proposed default*. JCD Poultry Farm
(Jeff Perilla, Co-Owner) has not supplied written confirmation for any of them.
The values are operational defaults implemented from the remediation brief, not
evidence of an approved farm policy. Each row must be confirmed or changed by
the client before they are presented as agreed policy.

| Policy | Value now enforced | Approval | Enforcement point(s) |
|---|---|---|---|
| Login OTP required each session | Yes | Proposed | `App\Http\Responses\LoginResponse`, `App\Http\Middleware\EnsureLoginOtpVerified`, `routes/web.php` (`otp.session`) |
| OTP code length | 6 digits | Proposed | `OtpService::codeLength()` |
| OTP validity | 10 minutes | Proposed | `config/otp.php`, `OtpService::send()` |
| OTP incorrect attempts | 5 per code | Proposed | `OtpService::verify()` |
| OTP temporary lockout | 15 minutes | Proposed | `OtpService::verify()`, `lockoutSecondsRemaining()` |
| OTP resend cooldown | 60 seconds | Proposed | `OtpService::canSend()`; login issues a new code outside the cooldown because it is not a resend |
| Email verification vs login OTP | Separate purposes; neither satisfies the other | Proposed | `OtpCode::PURPOSE_EMAIL_VERIFICATION`, `PURPOSE_LOGIN`, per-session `session_id` binding |
| Session fixation | Session ID regenerated after OTP success | Required | `OtpVerificationController::verify()` |
| Inactivity timeout | 3 calendar months | Proposed | `App\Http\Middleware\EnforceInactivityTimeout`, `config/policies.php` |
| Inactivity data retention | Account and data preserved; sessions revoked only | Required | `EnforceInactivityTimeout`, `App\Support\UserSessions` |
| Inactivity reset trigger | A qualifying authenticated page action refreshes `last_activity_at` (max once per 5 minutes); background polling does not | Proposed | `EnforceInactivityTimeout::REFRESH_AFTER_SECONDS` |
| Concurrent sessions | Allowed; each authenticates and verifies independently | Proposed | `LoginResponse`, `EnsureLoginOtpVerified` |
| Ordinary logout | Ends only the current session | Required | Fortify `/logout` |
| Logout everywhere | Available to every authenticated user | Proposed | `LogoutAllSessionsController`, `POST /logout-all` |
| Account suspension | Blocks login and revokes access on the next request; no data deletion | Proposed | `User::isSuspended()`, `LoginResponse`, `EnsureAccountIsActive`, `User::suspend()` |
| Own-stock adjustments | farm, distributor and retailer may adjust stock they currently hold | Proposed | `InventoryAdjustmentService::assertRoleCanAdjust()` |
| Adjustment reasons | damaged, broken, expired, missing, count_correction, other (remarks required for other) | Proposed | `config/policies.php`, `StoreInventoryAdjustmentRequest` |
| Adjustment signs | Positive or negative integer; never zero; never negative stock; never above minted trays | Required | `InventoryAdjustmentService::adjust()` inside a locked transaction |
| Adjustment immutability | Append-only rows; original `egg_batches.quantity_trays` never rewritten | Required | `inventory_adjustments` migration, `InventoryAdjustmentService` |
| Adjustment idempotency | Unique `(egg_batch_id, idempotency_key)`; repeat returns the original row | Required | migration unique index, `InventoryAdjustmentService` |
| Low-stock threshold | 10 trays | Proposed | `config/policies.php` (value only; notification delivery not yet implemented) |
| Audit retention | No automatic purge (0 = retain) | Proposed | `config/policies.php`, `AuditLogController` |
| Audit visibility | Farm-scoped, read-only, farm owner only | Proposed | `AuditLogController::index`, `routes/web.php` (`farm.audit.index`) |
| Audit failure recording | Failed operations recorded as `failure`, never success | Required | `AuditLog::RESULT_FAILURE`, `InventoryAdjustmentController::store()` |
| Public lookup | Exact UUID or `ITL-XXXXXXXX` only; generic failure; 10 requests/minute | Proposed | `ConsumerController::find()`, `routes/web.php` |
| Privacy consent | Required and enforced server-side at registration; timestamp stored | Required | `CreateNewUser`, `users.privacy_consented_at` |

## Known conflicts requiring approval

1. **Remember-me cookie.** Fortify's remember-me token authenticates a returning
   browser without a fresh OTP. This conflicts with "every new session requires
   OTP". Options: disable remember-me, or define remember-me as an approved
   second factor. No code change was made without a decision.
2. **Social sign-in (`OAuthController`).** Provider callback establishes a
   session without the per-session OTP challenge. Either treat the provider as
   the second factor (approve explicitly) or issue an OTP after callback.
3. **Shorter idle timeout.** `config/session.php` expires the session after
   `SESSION_LIFETIME` (default 120 minutes). That is an infrastructure session
   timeout and is *not* the three-calendar-month business policy; the business
   policy runs on top of it. Both are documented so the shorter value is not
   mistaken for the approved inactivity rule.
4. **Session revocation scope.** Per-user revocation works with the `database`
   session driver (the default). With `file`/`cookie` drivers, suspension and
   inactivity revoke only the current session; deployment must keep
   `SESSION_DRIVER=database` (documented in the test execution report).
5. **Low-stock notifications.** The threshold is configured but no notification
   is emitted yet; see the requirement register (F11).
