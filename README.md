<div align="center">

<img src="public/images/Itlogs.png" alt="ItLogs" width="110" />

# itLogs

**Farm-to-shelf supply chain transparency on a tamper-proof blockchain ledger.**

Every batch of eggs is sealed the moment it leaves the farm, checked and signed at every stop, and verifiable by anyone with a single QR scan.

[![Laravel](https://img.shields.io/badge/Laravel-13-FF2D20?logo=laravel&logoColor=white)](https://laravel.com)
[![PHP](https://img.shields.io/badge/PHP-8.3-777BB4?logo=php&logoColor=white)](https://php.net)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev)
[![Tailwind](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Inertia](https://img.shields.io/badge/Inertia.js-3-9553E9?logo=inertia&logoColor=white)](https://inertiajs.com)
[![MySQL](https://img.shields.io/badge/MySQL-8-4479A1?logo=mysql&logoColor=white)](https://www.mysql.com)
[![Hyperledger](https://img.shields.io/badge/Hyperledger_Besu-2F3134?logo=hyperledger&logoColor=white)](https://besu.hyperledger.org)

</div>

---

## Table of Contents

- [What is itLogs?](#what-is-itlogs)
- [The Business Flow](#the-business-flow)
- [How Verification Works](#how-verification-works)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Blockchain & Data Integrity](#blockchain--data-integrity)
- [Security](#security)
- [Getting Started](#getting-started)
- [Smart Contract & Hardhat Setup](#smart-contract--hardhat-setup)
- [Hyperledger Besu Local Network Setup](#hyperledger-besu-local-network-setup)
- [Development Team](#development-team)

---

## What is itLogs?

<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#f97316" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l8 4v6c0 5-3.5 7.5-8 10-4.5-2.5-8-5-8-10V6l8-4z"/></svg> **A shared record of truth for the egg supply chain.**

itLogs connects four groups — **farms**, **distributors**, **retailers**, and **customers** — on one shared, tamper-evident record. Instead of relying on paper trails and trust, every handoff is anchored to a blockchain ledger, so anyone can independently confirm where a tray of eggs came from and how it was handled.

**Why it exists:** food-borne illness outbreaks are hard to trace because supply chains are fragmented. When a farm, distributor, or retailer handles eggs, the moment of transfer is often recorded on paper — or not recorded at all. itLogs replaces guesswork with cryptographic proof:

- **Farms** mint a batch and immediately anchor it to the ledger.
- **Distributors** and **retailers** verify and sign every custody transfer.
- **Customers** scan a QR label to see the full journey — from a specific coop to their table — in plain, non-technical language.

---

## The Business Flow

<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#f97316" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/></svg> **From farm to shelf, every stop is recorded.**

```
FARM ──▶ DISTRIBUTOR ──▶ RETAILER ──▶ CUSTOMER
 │           │               │            │
 └─ mints    └─ scans &      └─ scans &   └─ scans QR
    batch       takes           receives    to verify
    (CREATED)   custody         to shelf    the journey
                (IN_CUSTODY)    (DELIVERED)
```

### Step by step

| Step | Actor | What happens | Batch status |
|---|---|---|---|
| **1. Harvest** | **Farm** | Records a new batch (flock, coop, grade, tray count, total eggs, health certificate, expiry date). The batch is **minted on the blockchain** and a QR label is generated. | `CREATED` |
| **2. Pickup** | **Distributor** | Scans the farm's QR label and **takes custody** of the batch — or **rejects** it (rejection is recorded on the ledger with a reason). Accepting moves the batch to the distributor's custody and grows their inventory (`IN`). | `IN_CUSTODY` / `REJECTED` |
| **3. Delivery** | **Retailer** | Scans the distributor's label and **receives the batch to the shelf**. The batch leaves the distributor's inventory (`OUT`) and lands on the retailer's shelf (`IN`). | `DELIVERED` |
| **4. Verification** | **Customer** | Scans the QR on the tray label. One scan shows the **complete journey** — origin farm, every handler, timestamps, and a human-readable blockchain confirmation. | — |

**Batch lifecycle:** `CREATED` → `IN_CUSTODY` → `DELIVERED` (or `REJECTED` at pickup)

### How custody & inventory really work

- **Custody transfers are scan-only.** A distributor takes custody by scanning the farm's QR; a retailer receives by scanning the distributor's QR. There is no manual "transfer" button — the scan IS the action.
- **Inventory is automatic.** The distributor's `IN` grows on pickup and their `OUT` grows the moment a retailer scans their label. The retailer's `IN` grows on receiving and their `OUT` reflects batches that expired and were pulled from the shelf.
- **Retailers can also receive directly from a farm.** If a batch is `CREATED` (still at the farm), a retailer can scan it straight to the shelf without a distributor in between.
- **Every transfer is ledger-anchored.** Each accepted or rejected handoff is hashed and committed to the blockchain, with the transaction hash stored on the custody log.

### The chat assistant

Each role gets a built-in AI assistant (ItLogs Assistant) with real-time access to their own data:

- **Farm:** `my batches`, `expiry`, `stats`, `grades`
- **Distributor:** `my custody`, `available`, `stats`
- **Retailer:** `my inventory`, `incoming`, `expiry`, `grades`
- **Anyone:** `help` — instant role-aware command list
- Anything else — answered conversationally by the LLM, grounded in live database context

---

## How Verification Works

<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#f97316" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/></svg> **Scan → Compare → Trust.**

1. A customer (or distributor/retailer) scans the QR label with their phone camera.
2. The app recomputes the batch's **SHA-256 state hash** from the live database fields — the exact same algorithm used when the batch was sealed.
3. The computed hash is compared against the **anchor stored on the blockchain ledger**.
4. If they match, the batch is genuine and untampered — shown in plain language, no technical jargon required. If anyone modified a single field (grade, quantity, owner, expiry...), the hashes diverge and the tamper is exposed.

The full farm credentials (business name, region, certifications) and every custody event are shown in an expandable, mobile-friendly format so any consumer can understand the batch's history.

---

## Features

<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#f97316" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/></svg> **What the system actually does.**

- **QR batch labels** — every batch gets a scannable label generated on creation
- **Scan-to-act workflows** — pickup, delivery, and public verification are all scan-driven
- **Automatic inventory** — per-role `IN` / on-hand / `OUT` tracking with zero manual entry
- **Blockchain verification** — dynamic hashing against a Hyperledger Besu ledger anchor
- **Role-based workspaces** — separate dashboards, history, and inventory for `farm`, `distributor`, and `retailer`
- **AI chat assistant** — role-aware commands plus conversational LLM answers with real DB context
- **Email OTP verification** — 6-digit codes that expire in ~60 seconds
- **Anti-DDoS & auth lockout** — rate limiting plus a 3-strike, 10-minute IP-based login lockout

---

## Tech Stack

| Layer | Technology | Purpose |
|---|---|---|
| Backend | **Laravel 13** (PHP 8.3) | Application framework, API, migrations, queues |
| Frontend | **React 19 + Inertia.js 3** | Server-driven SPA without a separate API layer |
| Styling | **Tailwind CSS 4 + shadcn/ui** | Themed, responsive UI (orange/yellow brand palette) |
| Database | **MySQL** (production) / **SQLite** (local) | Relational storage; two named connections |
| Ledger | **Hyperledger Besu** | Blockchain anchoring of batch integrity |
| AI | **OpenRouter** (free models) | Conversational chat assistant with DB context |
| Auth | **Laravel Fortify + Socialite** | Email/OTP + Google social sign-in |

---

## Blockchain & Data Integrity

<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#f97316" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg> **Hyperledger Besu — a permissioned Ethereum-compatible network.**

itLogs anchors every batch event on **Hyperledger Besu**, an enterprise-grade, Ethereum-compatible blockchain known for its privacy controls and throughput in permissioned supply-chain deployments.

### How anchoring works today

- **`BesuBlockchainInterface`** (contract) — the single abstraction for ledger reads/writes.
- **`RealBesuBlockchainService`** — selected by `BLOCKCHAIN_USE_REAL=true`; signs transactions locally, submits them to Besu, and waits for receipts.
- **`MockBesuBlockchainService`** — selected when `BLOCKCHAIN_USE_REAL=false`; emulates the ledger in application cache for offline development. No provider code edits are needed to switch implementations.

### Dynamic hashing (no static hashes stored)

- **`DynamicHashService`** recomputes a canonical **SHA-256 hash** over every integrity-critical batch field (IDs, dates, quantities, grades, flock/health details, status).
- The hash is **never persisted in MySQL** — it is computed on demand and compared against the anchor committed to the ledger at mint time.
- Changes to fields included in the canonical hash are detectable when compared with the latest valid on-chain anchor. This does not validate the truth of the original input or protect fields outside the hash.

---

## Security

<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#f97316" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg> **Defense in depth, not just login forms.**

| Control | Details |
|---|---|
| **OTP email verification** | 6-digit code, expires in ~60 seconds, limited attempts, auto-redirect after expiry |
| **Anti-DDoS rate limiting** | Request throttling per minute on chat/API endpoints |
| **Auth abuse lockout** | 3 failed login attempts → account locked for 10 minutes, keyed by **device IP + network address** (configurable in `.env`) |
| **Role-based access** | Exactly three roles — `farm`, `distributor`, `retailer` — enforced by middleware on every workspace |
| **Profile gating** | Workspaces require a completed business profile before access |
| **CSRF + verified emails** | Laravel defaults + email verification on all protected routes |
| **Production password policy** | 12+ chars, mixed case, symbols, numbers, uncompromised check |

---

## Getting Started

### Prerequisites

- PHP 8.3+
- Composer
- Node.js 20+
- MySQL or SQLite

### Installation

```bash
# 1. Install dependencies
composer install
npm install

# 2. Configure environment
cp .env.example .env
php artisan key:generate

# 3. Local database (SQLite — zero setup)
touch database/database.sqlite

# 4. Migrate & seed
php artisan migrate

# 5. Build frontend
npm run dev

# 6. Serve
php artisan serve
```

---

## Smart Contract & Hardhat Setup

The repository already contains **Hardhat 3**, Solidity `contracts/EggBatch.sol`, ethers deployment tooling, and Laravel's signed Besu integration. Use the checked-in configuration; do not initialize another Hardhat project.

```powershell
npm ci
npm run blockchain:compile
npm run blockchain:deploy -- --dev
php artisan config:clear
npm run blockchain:check
php scripts/check_blockchain.php
```

Start Besu first using the commands below. `--dev` permits the public test key only for local chain 1337. Deployment validates the live chain and signer, preserves existing contracts, and publishes ABI/address metadata. A missing recorded contract causes an error so an incorrect data directory cannot silently create an empty replacement.

**Existing data:** the workstation's contract `0xa50a51c09a5c451C52BB714527E1974b686D8e77` had three batches at inspection and remains selected. It is a legacy unrestricted contract. The updated source restricts writes to authorized accounts; recompiling does not upgrade an existing contract. `npm run blockchain:test` tests the updated contract in an isolated deployment without changing the app's existing anchors.

**Do not use `--force` for a normal release.** It deploys an empty ledger and changes the address. See the migration procedure in the [production guide](docs/PRODUCTION_DEPLOYMENT.md#9-existing-legacy-contract-migration).

## Hyperledger Besu Local Network Setup

The local node is installed in WSL `kali-linux`. The verified app chain uses native Linux data at `/home/haruki/besu-data-dev`, RPC `http://127.0.0.1:8545`, and chain ID **1337**.

The supplied Windows directory `C:\Users\escar\Music\besu-data` contains older files, including an incompatible chain-9999 genesis. It is preserved; it is not the directory containing the app's verified deployment.

From the project root in PowerShell:

```powershell
wsl -d kali-linux -- bash /mnt/c/Users/escar/Music/ItLogs/scripts/besu-local.sh start
wsl -d kali-linux -- bash /mnt/c/Users/escar/Music/ItLogs/scripts/besu-local.sh status
npm run blockchain:check
php scripts/check_blockchain.php
```

For logs or a graceful stop:

```powershell
wsl -d kali-linux -- bash /mnt/c/Users/escar/Music/ItLogs/scripts/besu-local.sh logs
wsl -d kali-linux -- bash /mnt/c/Users/escar/Music/ItLogs/scripts/besu-local.sh stop
```

Start again after reboot/WSL shutdown. RPC is loopback-only; active chain data stays on the native Linux filesystem.

The [detailed local guide](docs/BESU_LOCAL_DEVELOPMENT.md) covers prerequisites, fresh installation, environment variables, existing-chain preservation, Docker, troubleshooting and backups.

## Full Development Workflow

```powershell
# Existing project: preserve .env, APP_KEY, database and chain data.
php composer.phar install
npm ci
wsl -d kali-linux -- bash /mnt/c/Users/escar/Music/ItLogs/scripts/besu-local.sh start
npm run blockchain:compile
npm run blockchain:deploy -- --dev
php artisan config:clear
npm run blockchain:check
php scripts/check_blockchain.php
php artisan migrate:status
php artisan migrate
npm run build
php composer.phar run dev
```

Laravel serves at `http://127.0.0.1:8000`; the Composer command also starts Vite and a queue listener. Besu runs separately. For a fresh checkout, create `.env` from `.env.example` and generate APP_KEY once before these steps. Set database credentials and follow the local guide for a fresh chain's separate artifact/address.

The root `docker-compose.yml` is an optional **development/demo stack**, with a separate Docker chain and artifact at `resources/blockchain/docker/EggBatch.json`. Follow the [Docker instructions](docs/BESU_LOCAL_DEVELOPMENT.md#6-optional-docker-demo); do not run it on port 8545 alongside the WSL node.

## Troubleshooting

| Problem | First check |
| --- | --- |
| RPC refused | Start Besu; inspect `besu-local.sh logs`. |
| Missing Hardhat Windows native binding | Follow the local guide's npm platform dependency repair. |
| Chain/address mismatch | Verify RPC, active data directory, `.env`, and the published artifact. |
| PHP cannot sign | Verify GMP/BCMath and matching FROM address/private key. |
| Transactions rejected at zero gas | All private nodes must accept zero gas price; London+ genesis needs zeroBaseFee. |
| Changes to settings ignored | Clear Laravel config and restart workers. |
| Legacy unrestricted contract | Preserve existing anchors; use the production migration procedure. |

## Production Considerations

Follow [**Production deployment: itLogs + Besu + EggBatch**](docs/PRODUCTION_DEPLOYMENT.md) for:

- Four-validator QBFT topology, private RPC, firewall and key separation.
- Genesis generation and systemd templates in [deploy/besu](deploy/besu).
- Contract deployment, writer authorization/rotation and deployment evidence.
- Laravel/PHP-FPM/nginx, HTTPS, MySQL, workers, scheduler and release updates.
- Acceptance checks, monitoring, backups, recovery and legacy contract migration.

Production is not deployed by this local setup. The existing PHP integration also needs concurrency/idempotency safeguards before multi-user anchoring traffic; see the guide's explicit acceptance gates. The single-node dev network and its public signing key are for development only.

---

## Development Team

**The team behind itLogs — building supply chain transparency from farm to shelf.**

* **Josh** – Lead Developer & Blockchain Engineer | [GitHub](https://github.com/itsmeharuki) • [LinkedIn](https://www.linkedin.com/in/joshuaesc/) • [Email](https://www.google.com/search?q=mailto%3Aescarezjohnjoshuamanalo%40gmail.com)
* **Jem** – QA Engineer | [GitHub](https://github.com/jemzztone)
* **Keizy** – Founder & Product Lead / Project Manager | [Facebook](https://www.facebook.com/keizy.aala.06)
* **Lorence** – Frontend UI/UX Designer | [Facebook](https://www.facebook.com/Renzo.Renzlo)


---




<div align="center">

**itLogs** — building supply chain transparency from farm to shelf.

</div>
