# Besu at smart contract: local development

## Na-verify sa workstation noong 2026-10-10

| Component | Resulta |
| --- | --- |
| Windows project | `C:\Users\escar\Music\ItLogs` |
| Folder na ibinigay | `C:\Users\escar\Music\besu-data` — lumang data/config; hindi binago |
| Active chain data | WSL `kali-linux`, `/home/haruki/besu-data-dev` |
| Installed Besu | `24.8.0`, `/usr/local/bin/besu` -> installation under `/opt/besu` |
| RPC | `http://127.0.0.1:8545` |
| Chain ID | `1337` (`0x539`) |
| Existing EggBatch | `0xa50a51c09a5c451C52BB714527E1974b686D8e77` |
| Existing records | 3 batches at initial inspection; preserved |

The Windows folder contains an old chain-9999 genesis with zero gas limit and no consensus configuration. Its TOML files are not valid replacements for the Besu dev-network configuration. The actual app deployment was found on the native WSL dev chain. Do not pass those old files to `--genesis-file` or `--config-file`, and do not combine them with the existing dev database.

The installed Besu runs under Java 25 on this workstation. This is an observed working local combination, not a production compatibility recommendation. For a fresh installation, use the Java version required by the chosen Besu release (the old 24.8.0 setup used Java 21). Keep active RocksDB data on Linux storage; retain the Windows directory as historical data until intentionally migrated.

## 1. Dependencies

Use PHP 8.4+, Composer 2, Node 22.13+ or Node 24 LTS, npm, and WSL with Besu. PHP needs `gmp`, `bcmath`, `mbstring`, `curl`, `openssl`, XML and the selected PDO database driver. The repository already includes Hardhat 3 and ethers 6: do not run `hardhat --init` or add the older Hardhat toolbox configuration.

Run these from the project root in PowerShell:

```powershell
php composer.phar install
npm ci
```

If dependencies were installed from WSL and Windows reports missing `.cmd` launchers or native EDR bindings:

```powershell
npm rebuild --ignore-scripts --bin-links
npm install --ignore-scripts --include=optional
```

Avoid sharing one `node_modules` installation between Windows and Linux. The npm install command can change the lockfile; review it. Do not delete the lockfile to resolve a platform binding error.

## 2. Start and operate the existing Besu chain

```powershell
wsl -d kali-linux -- bash /mnt/c/Users/escar/Music/ItLogs/scripts/besu-local.sh start
wsl -d kali-linux -- bash /mnt/c/Users/escar/Music/ItLogs/scripts/besu-local.sh status
wsl -d kali-linux -- bash /mnt/c/Users/escar/Music/ItLogs/scripts/besu-local.sh logs
wsl -d kali-linux -- bash /mnt/c/Users/escar/Music/ItLogs/scripts/besu-local.sh stop
```

Wait for RPC startup before running checks. `start` runs Besu in the background, preserves the database, and records its PID. `stop` checks the PID's command line and requests graceful shutdown. Logs are in `~/besu-data-dev/itlogs-console.log`. Watch them inside WSL with `tail -f ~/besu-data-dev/itlogs-console.log`. The script does not create an automatic Windows startup task; run `start` after reboot or WSL shutdown.

On another Linux/WSL machine, use `bash scripts/besu-local.sh start`. Override `BESU_DATA_PATH` only intentionally; an empty directory creates a different ledger even when the chain ID is the same. A Docker Besu volume is also a different ledger.

RPC binds to loopback, browser CORS is not enabled, and P2P is disabled for this single-node dev chain. Laravel signs transactions server-side; MetaMask is unnecessary. If WSL RPC succeeds but the Windows check fails, check WSL localhost forwarding and whether another process owns port 8545 before changing network bindings.

## 3. Configure Laravel without replacing an existing .env

Only on a fresh checkout:

```powershell
Copy-Item .env.example .env
php artisan key:generate
```

For an existing install, keep its APP_KEY, database configuration and credentials. The local Besu variables are:

```dotenv
APP_ENV=local
BLOCKCHAIN_USE_REAL=true
BLOCKCHAIN_RPC_URL=http://127.0.0.1:8545
BLOCKCHAIN_CHAIN_ID=1337
BLOCKCHAIN_FROM_ADDRESS=0xfe3b557e8fb62b89f4916b721be55ceb828dbd73
# Public test key: NEVER use for production or real funds.
BLOCKCHAIN_PRIVATE_KEY=0x8f2a55949038a9610f50fb23b5883af3b4ecb3c3bb792cbcefbd1542c692be63
BLOCKCHAIN_CONTRACT_ADDRESS=0xa50a51c09a5c451C52BB714527E1974b686D8e77
BLOCKCHAIN_ARTIFACT_PATH=resources/blockchain/EggBatch.json
BLOCKCHAIN_GAS_LIMIT=2000000
BLOCKCHAIN_RPC_TIMEOUT=10
BLOCKCHAIN_RECEIPT_TIMEOUT=30
```

The address above belongs only to this workstation's preserved chain. On a new chain, leave the address empty and use a new artifact path, for example `resources/blockchain/fresh.local.json`. Never assume a copied address exists on a new chain.

The development app was started at `http://127.0.0.1:8000` and returned HTTP 200 during setup. It uses built assets; restart it after closing the development process or rebooting.

## 4. Compile, deploy, and verify

```powershell
npm run blockchain:compile
npm run blockchain:deploy -- --dev
php artisan config:clear
npm run blockchain:check
php scripts/check_blockchain.php
```

`--dev` explicitly permits the known dev key when no key was provided. Settings resolve from process environment, then `.env`. `BLOCKCHAIN_ENV_FILE` selects a different dotenv file for Node scripts; Laravel still uses its own normal environment/configuration.

The deployment script validates the live chain ID and signer address, reuses the recorded contract, and publishes ABI/address/transaction evidence for a new deployment. It fails on conflicting metadata or a missing recorded contract instead of silently replacing the ledger. Nonzero gas-price networks are not supported by the current application signer; this setup uses free gas.

`npm run blockchain:check` is read-only and checks chain, signer, artifact, bytecode, `totalBatches`, and writer authorization. `php scripts/check_blockchain.php` verifies Laravel's real service binding and a contract read. Run both: Node success alone does not prove PHP is configured correctly.

### Existing contract versus new contract source

The preserved September contract has unrestricted write methods. The updated source adds `owner`, `writers`, `setWriter`, and `transferOwnership`. Recompiling does not upgrade deployed bytecode. The local check explicitly reports the legacy contract; production checks reject it.

Use `npm run blockchain:test` to deploy a separate temporary test contract and exercise the new authorization and batch lifecycle. This writes only to a new test contract and does not change the application's artifact, address or existing batches. Test deployments remain on the dev chain.

To intentionally replace a disposable ledger:

```powershell
npm run blockchain:deploy -- --dev --force
php artisan config:clear
```

`--force` archives the previous artifact as a timestamped `.backup.json`, deploys an EMPTY contract, and switches the configured address. Existing application batches will no longer match that new ledger. Do not run this on the preserved database or production as an upgrade strategy. See the production guide's migration section.

## 5. Run the application

Set DB variables to the existing MySQL database, or configure SQLite for a new development install. Check before applying migrations:

```powershell
php artisan migrate:status
php artisan migrate
npm run build
php composer.phar run dev
```

`composer run dev` starts Laravel at `http://127.0.0.1:8000`, Vite, and the queue listener. Alternatively use Herd for PHP and `npm run dev` for assets. Besu runs separately. Seed only a new disposable database after reviewing `database/seeders`; never use `migrate:fresh` on existing data.

Verify a farm mint, recipient acceptance, and recall using test business records, then scan their QR trace pages. Hash verification detects changes to the fields included in the hash; it does not prove the original data was truthful. Blockchain writes and SQL commits are not one atomic transaction.

## 6. Optional Docker demo

The root `docker-compose.yml` is a development/demo stack, not the production topology. It runs Besu 24.8.0 dev mode, MySQL, deployment, PHP and nginx. Use a separate checkout/environment for Docker so host and container settings do not compete.

```bash
cp .env.docker.example .env   # fresh Docker checkout only
# Set APP_KEY, database secrets, and application integrations in .env.
docker compose up -d --build
docker compose logs -f besu contracts app
docker compose exec app php scripts/check_blockchain.php
docker compose stop
```

Docker publishes its deployment to `resources/blockchain/docker/EggBatch.json`, isolated from the host artifact. RPC is published on `127.0.0.1:8545`; stop the WSL node or set `BESU_RPC_PORT=8546` before starting Docker. nginx serves port 8080 by default. `docker compose down` preserves named volumes; `down -v` destroys their data. The existing demo stack does not run a separate scheduler/queue service; run those explicitly if testing queued or scheduled features.

## Troubleshooting

| Symptom | Action |
| --- | --- |
| Connection refused | Start Besu, inspect its log, then check RPC from WSL and Windows. |
| Chain mismatch | Compare `eth_chainId` with `.env`; do not change a populated chain's genesis. |
| No code at address | Verify the data directory and environment-specific artifact; restore the correct chain. |
| Unauthorized writer | Owner must grant the configured signer write access; signing key and FROM address must match. |
| Transaction underpriced | App signs zero gas price; configure all private nodes with min gas price 0 and, on London+, zeroBaseFee. |
| Invalid opcode / deploy runs out of gas | Compile with repository Hardhat config (`evmVersion: paris`); check chain fork support and block gas limit. |
| PHP signing failure | Confirm `php -m` includes GMP and BCMath and CLI/web PHP use the intended configuration. |
| Config edits ignored | `php artisan config:clear`; restart queue workers and reload PHP-FPM/Herd as appropriate. |
| Nonce too low/replacement | Do not submit concurrent transactions with the same signer; inspect pending receipts before retrying. |
| Receipt timeout | A timeout does not mean the transaction failed. Query the transaction hash before another business action. |

## Backup

Stop the managed node and confirm its PID exits before making a cold copy of `~/besu-data-dev`. Keep the node key, genesis/network metadata and database together. Back up SQL, the published contract artifact and `.env` separately into protected storage. Do not copy a live RocksDB directory and assume it is consistent. Restore into an isolated directory and verify the same contract and existing batch hashes before directing the app to it.
