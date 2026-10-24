# Automated tests

Run commands from the project root after installing Composer and npm dependencies.

## Application checks

```powershell
composer ci:check
```

This runs ESLint, Prettier, TypeScript, navigation unit tests, Pint, PHPStan, and the Laravel unit/feature suite. Laravel tests use in-memory SQLite, mock blockchain anchoring, an array mailer, and synchronous queues. Unexpected outbound HTTP requests fail the tests; AI-provider requests are faked explicitly when testing retries.

The feature suite covers authentication, registration, OTP verification and expiry, profile completion, role and verification access, batch creation and validation, pickup and rejection, retailer receiving, split quantities, inventory and reports, history ownership and filtering, public tracing and tamper detection, address APIs, chat commands, provider retries, security throttling, password reset, and account settings.

The three existing two-factor tests are skipped when Fortify two-factor authentication is disabled. They do not represent coverage of an enabled two-factor deployment.

## Desktop and mobile browser tests

Install Chromium once:

```powershell
npx playwright install chromium
```

Build and test the actual production assets:

```powershell
npm run test:browser
```

The browser suite runs Chromium with desktop and mobile viewports. It checks role navigation, the selected sidebar/mobile item, query filters, trailing slashes, browser back/forward, reloads, Settings tabs, the login lockout countdown, OTP expiry, and the farm New Batch dialog.

These tests serve deterministic Inertia responses from a loopback-only fixture server on port 4179. They exercise the production React bundle and React Compiler without creating accounts or changing the application database. Laravel feature tests separately exercise the real controllers and middleware. Browser tests do not confirm physical camera scanning, real email delivery, Google OAuth, or live AI-provider availability.

Run only the URL-matching unit tests with `npm run test:unit`, or both frontend suites with `npm test`. Failure traces are written to the ignored `test-results/` directory.

## Local blockchain integration

With the existing local Besu chain configured and running:

```powershell
npm run blockchain:test
```

The blockchain suite requires a loopback RPC endpoint, chain ID 1337, and a non-production environment. It deploys isolated test contracts to check deployment validation, metadata reuse, authorization, lifecycle operations, and writer rotation. It verifies that the application's contract artifact is preserved. It does not reset the existing chain or replace the application contract.

See [BESU_LOCAL_DEVELOPMENT.md](BESU_LOCAL_DEVELOPMENT.md) for the existing chain's start and configuration commands.
