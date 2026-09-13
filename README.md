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
- **`MockBesuBlockchainService`** — the current implementation. It emulates the Besu ledger in the application cache with deterministic `0x…` transaction hashes, so the full dynamic-verification pipeline can be developed and demoed **without a live Besu RPC node**.
- **Swapping to a live network** — because all domain code depends only on the contract, connecting a real Besu node is a one-line change in `AppServiceProvider`: bind a `web3.php`-backed implementation to the same interface. No domain code changes required.

### Dynamic hashing (no static hashes stored)

- **`DynamicHashService`** recomputes a canonical **SHA-256 hash** over every integrity-critical batch field (IDs, dates, quantities, grades, flock/health details, status).
- The hash is **never persisted in MySQL** — it is computed on demand and compared against the anchor committed to the ledger at mint time.
- Result: any direct database modification is instantly detectable during verification.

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

This section explains how to deploy and interact with the Solidity smart contract that powers the blockchain anchoring in itLogs, and how to configure Hyperledger Besu for local development.

### Hardhat Installation & Setup

**1. Install Hardhat**

```bash
# From the project root
cd itLogs

# Initialize Hardhat (if not already done)
npm init hardhat@latest

# Or install Hardhat as a dev dependency
npm install --save-dev hardhat

# Install the Toolbox bundle (recommended)
npm install --save-dev @nomicfoundation/hardhat-toolbox
```

**2. Hardhat Configuration**

Create or update `hardhat.config.js`:

```javascript
/** @type import('hardhat/config').HardhatUserConfig */
module.exports = {
  solidity: "0.8.24",
  networks: {
    // Local Besu network (default dev network)
    localhost: {
      url: "http://127.0.0.1:8545",
      chainId: 31337,
    },
    // Your custom Besu network
    besu: {
      url: "http://127.0.0.1:8545", // or your RPC endpoint
      chainId: 9999,
      gas: "auto",
      gasPrice: "auto",
    },
  },
};
```

**3. The Solidity Contract**

The contract `contracts/EggBatch.sol` provides on-chain anchoring:

```solidity
// Key functions:
// - createBatch(bytes32 _stateHash, uint256 _quantity, string calldata _action)
// - transferBatch(uint256 _batchId, bytes32 _stateHash, address _from, address _to, uint256 _quantity, string calldata _action)
// - recallBatch(uint256 _batchId, bytes32 _stateHash, address _actor, string calldata _action)
// - getBatchStateHash(uint256 _batchId) view
// - getTransactions(uint256 _batchId) view
// - isHealthy() view
```

**4. Deploy the Contract**

```bash
# Compile the contract
npx hardhat compile

# Deploy to local Besu network
npx hardhat run scripts/deploy_eggbatch.js --network besu

# Expected output:
# Deploying the EggBatch contract...
# EggBatch contract deployed to: 0xAbC123... (your contract address)
# Transaction hash: 0xTransactionHash...
```

**5. Interact with the Deployed Contract**

```bash
# Check contract status
npx hardhat verify --network besu <CONTRACT_ADDRESS>

# Call a view function
npx hardhat console --network besu
# > await eggBatch.getBatchStateHash(1);
# > await eggBatch.isHealthy();
```

**6. Laravel Integration**

Update `app/Providers/AppServiceProvider.php` to bind the real implementation:

```php
// In the register() method, when using real Besu:
$useRealBesu = $this->app->environment('production') || config('blockchain.use_real_besu', false);

if ($useRealBesu) {
    $rpcUrl = config('blockchain.rpc_url', 'http://127.0.0.1:8545');
    $this->app->bind(BesuBlockchainInterface::class, function () use ($rpcUrl) {
        return new RealBesuBlockchainService($rpcUrl);
    });
} else {
    // Default to mock for development/testing
    $this->app->bind(BesuBlockchainInterface::class, MockBesuBlockchainService::class);
}
```

---

## Hyperledger Besu Local Network Setup

This section explains how to run Hyperledger Besu on your local machine for development and testing.

### 1. Prerequisites

- **Java 21** (required for Besu 24.8.0)
- **Docker** (optional, for containerized deployment)
- **sufficient disk space** (at least 20GB for blockchain data)

### 2. Install Besu

```bash
# Download from:
# https://besu.hyperledger.org/releases/besu-24.8.0/

# Verify installation
besu --version
# Should output: besu/v24.8.0/linux-x86_64/openjdk-java-21
```

### 3. Run Besu Locally (Development Mode)

```bash
# Create data directory
mkdir -p ~/besu-data

# Initialize with dev configuration
besu --miner-enabled \
     --miner-coinbase=0x0000000000000000000000000000000000000001 \
     --rpc-http-enabled \
     --rpc-http-api=ETH,NET,IBFT,ADMIN \
     --rpc-http-host=0.0.0.0 \
     --rpc-http-port=8545 \
     --rpc-http-cors-origins="*" \
     --network-id=9999 \
     --chain-id=9999 \
     --profile=dev \
     --data-path=~/besu-data

# Or use the provided start script in the itLogs project
# (ensure you're in the besu-data directory)
```

### 4. Verify Besu is Running

```bash
# Check if node is listening
curl -s -X POST http://127.0.0.1:8545 \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","method":"eth_chainId","params":[],"id":1}'

# Expected output: {"jsonrpc":"2.0","id":1,"result":"0x539"}

# Check block number
curl -s -X POST http://127.0.0.1:8545 \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","method":"eth_blockNumber","params":[],"id":1}'

# Expected output: {"jsonrpc":"2.0","id":1,"result":"0x1"}
```

### 5. Required Packages

```bash
# Install web3.php for PHP integration
composer require web3p/web3.php

# Or via the project's composer.json (already included)
# "web3p/web3.php": "^0.1.6"
```

### 6. Besu Configuration Files

Create `~/besu-data/devnet-config.toml`:

```toml
[ibft]
genesisAccounts = [
  { "address": "0x0000000000000000000000000000000000000001", "balance": "0x2000000000000000000000000000000000000000000000000000000000000000" },
  { "address": "0x0000000000000000000000000000000000000002", "balance": "0x200000000000000000000000000000000000000000000000000000000000000" },
  { "address": "0x0000000000000000000000000000000000000003", "balance": "0x20000000000000000000000000000000000000000000000000000000000000" },
  { "address": "0x0000000000000000000000000000000000000004", "balance": "0x200000000000000000000000000000000000000000000000000000000000000" }
]
blockValidators = [
  "0x0000000000000000000000000000000000000001",
  "0x000000000000000000000000000000000000002",
  "0x000000000000000000000000000000000000003",
  "0x0000000000000000000000000000000000000004"
]
blockValidatorPeriodSecs = 5
epochLength = 30000
```

### 7. Stopping and Restarting Besu

```bash
# Stop the running Besu node
# Find the process
ps aux | grep besu

# Kill it
kill <PID>

# Or use Ctrl+C in the terminal where it's running

# To restart, run the same command again
```

---

## Full Development Workflow

### 1. Start Besu

```bash
# In one terminal
cd ~/besu-data
besu --miner-enabled --miner-coinbase=0x00000000000000000000000000000000000000001 \
     --rpc-http-enabled --rpc-http-api=ETH,NET,IBFT,ADMIN \
     --rpc-http-host=0.0.0.0 --rpc-http-port=8545 \
     --rpc-http-cors-origins="*" --network-id=9999 --chain-id=9999 --profile=dev --data-path=~/besu-data
```

### 2. Install Dependencies

```bash
cd itLogs
composer install
npm install
```

### 3. Configure Environment

```bash
cp .env.example .env
php artisan key:generate
# Set blockchain settings in .env
echo "BLOCKCHAIN_USE_REAL=true" >> .env
echo "BLOCKCHAIN_RPC_URL=http://127.0.0.1:8545" >> .env
```

### 4. Migrate & Build

```bash
php artisan migrate
npm run dev
```

### 4. Deploy Contract

```bash
# Terminal 2
npx hardhat compile
npx hardhat run scripts/deploy_eggbatch.js --network besu
# Note the contract address

# Terminal 3 (or same after deployment)
# Update .env or config if needed to point to contract
```

### 5. Serve the Application

```bash
php artisan serve
# Visit: http://localhost:8000
```

### 6. Test the Full Flow

1. **Create a batch** - Use the farm workspace or API
2. **Verify hash anchoring** - The batch hash is computed from DB fields and anchored to Besu
3. **Scan QR** - Verify the batch integrity by comparing live hash vs ledger hash
4. **Transfer custody** - Distributor/retailer scans and transfers, hash is re-anchored

---

## Troubleshooting

| Issue | Solution |
|---|---|
| **Besu not starting** | Ensure Java 21 is installed. Check `which java` |
| **Connection refused (port 8545)** | Verify Besu is running. Check `curl http://127.0.0.1:8545` |
| **Contract deployment fails** | Ensure `hardhat.config.js` network settings match your Besu config |
| **Hash mismatch in verification** | Ensure the original hash was anchored when batch was created (`CreateEggBatchAction` / `TransferCustodyAction`) |
| **Out of gas errors** | Increase gas limit in `hardhat.config.js` or adjust miner settings in Besu |

---

## Production Considerations

- **Never run Besu with `--dev-permissioned` in production** - use proper permissioning
- **Use a proper IBFT configuration** with multiple validators for block production resilience
- **Set up private transaction privacy** if handling sensitive supply chain data
- **Configure metrics and monitoring** (Prometheus endpoint on port 9545)
- **Backup the data directory** (`~/besu-data`) regularly
- **Use a proper RPC endpoint** with authentication for production deployments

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
