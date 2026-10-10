# Production deployment: itLogs + Besu + EggBatch

This is an operator runbook and reviewed configuration scaffold, not evidence of a deployed production system. The local chain was restored and verified on 2026-10-10. Production requires your servers, private network, DNS, TLS certificates, credentials and acceptance testing. Commands below target Ubuntu/Debian Linux and Bash unless labeled otherwise. Run them on the intended server, not the Windows development folder.

## 1. Architecture and release decisions

Use four Besu QBFT validators across independent failure domains, plus a private application-facing RPC node. Four validators tolerate one unavailable/faulty validator; keep at least three available and restart only one at a time. The application RPC node uses the same genesis and peers but is not one of the genesis validators. This separates app traffic from consensus administration. [Official QBFT tutorial](https://docs.besu-eth.org/private-networks/tutorials/qbft).

```text
Internet -> HTTPS nginx -> PHP-FPM Laravel -> private MySQL
                                  |          queue worker + scheduler
                                  v
                         private Besu RPC node
                                  |
                  validators V1, V2, V3, V4 (QBFT)
```

Before installation, record an approved release manifest: repository commit, PHP/Node/MySQL versions, Besu release and checksum/image digest, supported Java version, chain ID, genesis hash, four validator addresses, deployment address, signer address and artifact checksum. Do not use `latest` tags or copy the workstation's old Besu/Java combination into production without release testing. The checked-in `24.8.0` image is retained for legacy development compatibility only.

The root Docker Compose file runs a single dev miner with a public key. Do not expose it as production. This guide uses native services so validator storage, RPC access and application releases can be operated independently.

## 2. Network and secrets

| Port/service | Allowed source |
| --- | --- |
| App 443 | Intended users/internet through HTTPS |
| App 80 | HTTPS redirect or certificate validation |
| SSH | Operations VPN/bastion only |
| Besu P2P 30303 TCP | Explicit validator/RPC private IPs only |
| Discovery UDP | Closed in this static-peer example |
| RPC 8545 | Loopback; app uses a local SSH tunnel or a protected private RPC gateway |
| Metrics 9545 | Loopback or protected monitoring collector |
| MySQL 3306 | App/backup hosts only |

Host allowlists and CORS are not authentication. Do not publish 8545 publicly. Keep RPC administrative namespaces on validator loopback only. For remote application access, prefer a supervised SSH tunnel to the RPC host, or a TLS/mTLS reverse proxy restricted to the app network. Never put RPC credentials in frontend `VITE_*` variables.

Use distinct secrets for validator node identities, contract owner/deployer, application writer, database account and APP_KEY. The existing PHP service needs a raw signing key in its protected runtime configuration; HSM/remote signing is not implemented. Do not claim HSM protection without changing and testing that integration. Store secrets in your deployment secret manager, restrict runtime file permissions, and redact diagnostics/backups.

## 3. Generate a new QBFT network once

Start from `deploy/besu/qbft-config.example.json`. Choose a chain ID reserved for this private deployment; the example is `20261010`. Do not reuse development chain 1337 or modify an established chain's genesis to change IDs.

The app submits legacy transactions with `gasPrice=0`. Therefore use `zeroBaseFee=true` for this London-enabled genesis and `min-gas-price=0` on every node. Capacity still has gas limits; free gas does not mean unlimited execution. [Besu free-gas configuration](https://docs.besu-eth.org/private-networks/how-to/configure/free-gas).

On a protected provisioning host with the approved Besu binary:

```bash
umask 077
mkdir -p ~/itlogs-network-provision
cd ~/itlogs-network-provision
cp /srv/itlogs/source/deploy/besu/qbft-config.example.json qbft-config.json
# Review chainId and consensus timings before generation.
/opt/besu/bin/besu operator generate-blockchain-config \
  --config-file=qbft-config.json --to=networkFiles --private-key-file-name=key
sha256sum networkFiles/genesis.json
```

Generated `extraData` identifies the four validators. Securely assign each generated key directory to exactly one server and record that mapping. Distribute the identical genesis to every node; private node keys must not be shared among running nodes. Do not regenerate keys/genesis on reboot. `alloc` is empty because this is a zero-fee network; add only approved public account addresses and balances before generation if your policy needs funding. Never put private keys into genesis.

The example enables Berlin/London and compiles Solidity for Paris without PUSH0. Validate the chosen Besu release against this fork configuration in staging; later fork activation is a planned chain upgrade, not a casual config edit.

## 4. Install and start validators

On each validator, install the approved Besu binary at `/opt/besu` and its required Java runtime. Verify the release checksum and `besu --version`. Create a dedicated account and install the generated files (replace the address path with that node's assigned directory):

```bash
sudo useradd --system --home /var/lib/besu --shell /usr/sbin/nologin besu
sudo install -d -o besu -g besu -m 700 /var/lib/besu
sudo install -d -o root -g besu -m 750 /etc/besu
sudo install -o root -g besu -m 640 networkFiles/genesis.json /etc/besu/genesis.json
sudo install -o besu -g besu -m 600 networkFiles/keys/REPLACE_NODE_ADDRESS/key /var/lib/besu/key
sudo install -o root -g besu -m 640 /srv/itlogs/source/deploy/besu/validator.example.toml /etc/besu/config.toml
sudo install -m 644 /srv/itlogs/source/deploy/besu/besu.service /etc/systemd/system/besu.service
```

Edit `p2p-host` per node (for example 10.20.0.11–14), keep `network-id` consistent, and verify the `JAVA_HOME`/PATH visible to systemd. If Java is not installed system-wide, add its `JAVA_HOME` and executable PATH in a systemd drop-in. The service runs without root and only writes its data directory.

Create `/var/lib/besu/static-nodes.json` on each node with the other peers. Replace each `PUBLIC_KEY` with that node's full 128-hex-character public key, without `0x`; it is not the 40-character account address:

```json
[
  "enode://PUBLIC_KEY_OF_V2@10.20.0.12:30303",
  "enode://PUBLIC_KEY_OF_V3@10.20.0.13:30303",
  "enode://PUBLIC_KEY_OF_V4@10.20.0.14:30303"
]
```

Set ownership `besu:besu` and mode `600`. Include the RPC peer when its public key is available. Static peer lists manage connectivity, not identity authorization; enforce the network firewall and configure/test Besu node permissioning if your consortium requires identity-level admission. The official [permissioned-network tutorial](https://docs.besu-eth.org/private-networks/tutorials/permissioning) describes that additional layer.

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now besu
sudo systemctl status besu --no-pager
sudo journalctl -u besu -n 100 --no-pager
```

Start all four validators. From each server:

```bash
curl --fail -sS http://127.0.0.1:8545 -H 'Content-Type: application/json' \
  --data '{"jsonrpc":"2.0","id":1,"method":"eth_chainId","params":[]}'
curl --fail -sS http://127.0.0.1:8545 -H 'Content-Type: application/json' \
  --data '{"jsonrpc":"2.0","id":2,"method":"qbft_getValidatorsByBlockNumber","params":["latest"]}'
curl --fail -sS http://127.0.0.1:8545 -H 'Content-Type: application/json' \
  --data '{"jsonrpc":"2.0","id":3,"method":"eth_blockNumber","params":[]}'
```

Confirm identical chain IDs and validator sets, peer connectivity and increasing block numbers. Check `eth_getBlockByNumber("0x0",false)` hashes match across nodes; chain ID alone does not uniquely identify a chain. Stop one validator in staging and confirm the other three continue; bring it back and verify catch-up before touching another.

## 5. Install the private RPC node

Use the same service layout, genesis and static peers on a fifth machine. Use a distinct node key generated by Besu on its fresh data directory, not a validator key. Change its `p2p-host`; set `rpc-http-api=["ETH","NET","WEB3"]` and keep RPC on loopback. Copy the RPC node's enode into validator peer lists as required. Confirm it syncs to the same head before deployment.

For the tunnel option, run from the app host with a restricted SSH account:

```bash
ssh -N -o ExitOnForwardFailure=yes -o ServerAliveInterval=30 \
  -L 127.0.0.1:8545:127.0.0.1:8545 rpc-tunnel@RPC_PRIVATE_HOST
```

Pin the SSH host key, restrict the authorized key to the intended forwarding destination, and supervise this tunnel with systemd in production. Configure monitoring/restart before go-live. The app and deployer then use `http://127.0.0.1:8545`. A tunnel running in a terminal is only a connectivity test.

## 6. Contract deployment and key separation

Build from the approved commit on a protected release host that can reach RPC:

```bash
npm ci
npm run blockchain:compile
```

Create a protected `.env.blockchain.local` (gitignored) with the production deployment values. The signer here is the owner/deployer, not the long-term application writer:

```dotenv
APP_ENV=production
BLOCKCHAIN_RPC_URL=http://127.0.0.1:8545
BLOCKCHAIN_CHAIN_ID=20261010
BLOCKCHAIN_FROM_ADDRESS=OWNER_DEPLOYER_ADDRESS
BLOCKCHAIN_PRIVATE_KEY=OWNER_DEPLOYER_PRIVATE_KEY
BLOCKCHAIN_CONTRACT_ADDRESS=
BLOCKCHAIN_ARTIFACT_PATH=resources/blockchain/production/EggBatch.json
BLOCKCHAIN_GAS_LIMIT=3000000
```

Keep the production artifact path separate from the tracked local artifact. Deploy once:

```bash
chmod 600 .env.blockchain.local
BLOCKCHAIN_ENV_FILE=.env.blockchain.local npm run blockchain:deploy
```

The script refuses the public dev key when APP_ENV is production. It compares the live RPC chain ID, verifies the signer, waits for a successful receipt, and saves ABI, address, block number, transaction hash and runtime-code hash. Re-running preserves the recorded contract; `--force` is not a routine release command. If deployment times out, inspect the printed transaction hash and receipt before retrying or changing metadata.

Authorize a dedicated app writer. With the owner settings loaded, run this from the project root (supply the PUBLIC writer address):

```bash
BLOCKCHAIN_ENV_FILE=.env.blockchain.local WRITER_ADDRESS=REPLACE_PUBLIC_ADDRESS node --input-type=module <<'NODE'
import { readFileSync } from 'node:fs';
import { Contract, JsonRpcProvider, Wallet } from 'ethers';
import { artifactPath, setting } from './scripts/blockchain-config.js';
const provider = new JsonRpcProvider(setting('BLOCKCHAIN_RPC_URL'));
try {
  const artifact = JSON.parse(readFileSync(artifactPath, 'utf8'));
  const owner = new Wallet(setting('BLOCKCHAIN_PRIVATE_KEY'), provider);
  const ledger = new Contract(artifact.address, artifact.abi, owner);
  const tx = await ledger.setWriter(process.env.WRITER_ADDRESS, true, { gasPrice: 0 });
  console.log('Grant tx:', tx.hash);
  await tx.wait();
  console.log('Writer authorized:', await ledger.writers(process.env.WRITER_ADDRESS));
} finally { provider.destroy(); }
NODE
```

For revocation, call `setWriter(oldAddress,false)` as owner. For ownership rotation, call `transferOwnership(newOwner)` and verify `owner()`. Ownership does not automatically add or remove writer permissions. Store the owner key offline after configuration; do not place it in Laravel's environment.

## 7. Application deployment

Provision PHP 8.4+ with Composer-required extensions, nginx, MySQL 8.4, and Node for asset builds. Create a least-privilege MySQL user and a dedicated service account `itlogs`. Use `/srv/itlogs/current` as the live application directory or release symlink and `/srv/itlogs/shared` for persistent `.env`, storage and contract metadata. Point nginx only to `current/public`.

Prepare runtime `.env` with the app writer's key and address, the deployed contract address and ABI path, plus:

```dotenv
APP_ENV=production
APP_DEBUG=false
APP_URL=https://YOUR_DOMAIN
APP_KEY=YOUR_PERSISTENT_LARAVEL_KEY
LOG_CHANNEL=daily
DB_CONNECTION=mysql
DB_HOST=YOUR_PRIVATE_DATABASE_HOST
DB_PORT=3306
DB_DATABASE=itlogs
DB_USERNAME=itlogs
DB_PASSWORD=YOUR_DATABASE_SECRET
SESSION_SECURE_COOKIE=true
QUEUE_CONNECTION=database
BLOCKCHAIN_USE_REAL=true
BLOCKCHAIN_RPC_URL=http://127.0.0.1:8545
BLOCKCHAIN_CHAIN_ID=20261010
BLOCKCHAIN_FROM_ADDRESS=APP_WRITER_ADDRESS
BLOCKCHAIN_PRIVATE_KEY=APP_WRITER_PRIVATE_KEY
BLOCKCHAIN_CONTRACT_ADDRESS=DEPLOYED_ADDRESS
BLOCKCHAIN_ARTIFACT_PATH=resources/blockchain/production/EggBatch.json
BLOCKCHAIN_GAS_LIMIT=2000000
BLOCKCHAIN_RPC_TIMEOUT=10
BLOCKCHAIN_RECEIPT_TIMEOUT=30
```

Set mail, OAuth callback URLs and other integrations from `.env.example` as needed. On the FIRST installation only, generate APP_KEY with `php artisan key:generate`. Preserve it thereafter; changing it breaks encrypted application data and sessions.

Stage the approved source, environment, artifact and storage links before running:

```bash
composer install --no-dev --prefer-dist --no-interaction --optimize-autoloader
npm ci
npm run build
php artisan storage:link
# Back up SQL and review pending migrations before applying.
php artisan migrate --force
php artisan optimize
npm run blockchain:check
php scripts/check_blockchain.php
```

The Vite build invokes PHP/Wayfinder, so PHP and vendor dependencies must be available on the build host. Permit writes to `storage` and `bootstrap/cache`, not the entire source tree. Serve the resulting assets without Vite's development server. Keep `.env` readable only by the service owner/group and outside the public root. Use the Laravel [deployment documentation](https://laravel.com/framework/docs/13.x/deployment) for the nginx/FPM template matching your installed PHP socket and application path.

Install a TLS certificate for the real domain, verify automatic renewal, configure secure cookies and proxy trust for your actual reverse proxy, and confirm HTTP redirects to HTTPS. Obtain the certificate before loading a config that references its files (DNS validation can work before the traffic cutover). Do not point production traffic at the new release before smoke tests pass.

The nginx template is `deploy/nginx/itlogs.conf.example`. Replace `example.com`, certificate paths, PHP socket and document root. Ensure the nginx worker can traverse the release directories and access the PHP-FPM socket. The template supports a symlinked release root and executes only Laravel's front controller:

```bash
sudo install -m 644 deploy/nginx/itlogs.conf.example /etc/nginx/sites-available/itlogs
sudoedit /etc/nginx/sites-available/itlogs
sudo ln -s /etc/nginx/sites-available/itlogs /etc/nginx/sites-enabled/itlogs
sudo nginx -t
sudo systemctl reload nginx
curl --fail --resolve YOUR_DOMAIN:443:YOUR_APP_IP https://YOUR_DOMAIN/
```

Use the `ln` command only on first installation. For HTTP-based certificate renewal, configure the issuer's challenge handling before using this redirect-only port-80 template; alternatively use DNS validation. Align nginx upload limits with PHP and application validation.

Run a supervised queue worker, for example `/etc/systemd/system/itlogs-queue.service`:

```ini
[Unit]
Description=itLogs queue worker
After=network-online.target
[Service]
User=itlogs
Group=itlogs
WorkingDirectory=/srv/itlogs/current
ExecStart=/usr/bin/php artisan queue:work --sleep=3 --tries=3 --timeout=90
Restart=always
RestartSec=5
TimeoutStopSec=120
UMask=0027
[Install]
WantedBy=multi-user.target
```

Set the queue connection's `retry_after` ABOVE worker timeout (for example 120 seconds for timeout 90) in `config/queue.php`, and review external-call timeouts. Enable/start the service. Run the scheduler under the service account's crontab, even if only future features need it:

```cron
* * * * * cd /srv/itlogs/current && /usr/bin/php artisan schedule:run >> /srv/itlogs/shared/scheduler.log 2>&1
```

Rotate that log. On each release, rebuild configuration cache, reload PHP-FPM, and run `php artisan queue:restart` so workers load the new code. Use `php artisan down` during incompatible migrations and `php artisan up` after acceptance checks. Database rollback is a separate operation; switching a code symlink does not undo migrations or blockchain writes.

## 8. Acceptance gates and application limitations

Before go-live, verify all of the following in staging with the same topology and selected versions:

Run `composer audit` and `npm audit` against the release lockfiles and resolve applicable findings. The local dependency repair reported 5 npm findings (3 high, 2 critical); this setup did not perform a dependency security upgrade. Production approval must include dependency triage in addition to the checks below.

1. RPC checks report production chain, expected contract and authorized app writer; Laravel uses the real service.
2. Farm mint, accepted/rejected custody transfer and regulator recall produce successful receipts and matching public trace hashes.
3. An unauthorized wallet cannot create, transfer, recall, grant writers or transfer ownership.
4. Database tampering produces a verification mismatch. RPC outage prevents a successful new anchor and trace pages report unverified status.
5. Restart one validator, RPC node, PHP and workers independently; confirm recovery and continuity of existing batches.
6. Backup restoration reproduces SQL data, contract address and batch state hashes.

**Remaining application design limits:** the current PHP signer reads a pending nonce without a distributed lock. Concurrent requests sharing one writer can collide. Anchoring is synchronous; a single queue worker alone does not serialize web requests. SQL transactions cannot atomically roll back an already-mined blockchain transaction, and receipt timeout can leave an eventual on-chain success after SQL rollback. Before multi-user production traffic, implement and test signer serialization plus durable outbox/idempotency/reconciliation, or explicitly constrain operations to one in-flight anchoring request with an audited reconciliation process. This setup work does not implement that larger workflow redesign.

## 9. Existing legacy contract migration

The local preserved contract already contains three batches and has unrestricted writers. The new Solidity source is writer-restricted, but existing deployed contracts are immutable and have no proxy upgrade mechanism. Do not describe `compile` or `--force` as an in-place upgrade.

For a new production environment, start with a fresh database/business onboarding and a new protected contract. For an established production ledger, freeze writes, back up SQL and chain metadata, inventory every batch/hash/receipt and approve a migration design. The current app reads one configured contract; switching addresses loses automatic access to old anchors. Implement versioned contract lookup or an explicit, verified re-anchoring migration before switching. Preserve old chain data and receipts for audit; re-anchoring is a new attestation, not a copy of historical consensus events.

## 10. Operations, backup and recovery

Check block progression, connected peers, validator availability, RPC latency/errors, pending transactions, receipt failures, disk/free inodes, JVM memory/GC, queue failures and PHP logs. `isHealthy()` alone only proves RPC responds; it does not prove consensus is advancing. Alert on a stalled head and on two unavailable validators before the network stops progressing.

Use `systemctl status besu` and `journalctl -u besu` for node operations. Keep metrics private. Perform rolling maintenance one validator at a time, waiting for full catch-up before the next. Do not enable public DEBUG/ADMIN RPC as a troubleshooting shortcut.

Back up SQL consistently (`mysqldump --single-transaction` for InnoDB, with credentials in a protected client file), uploaded storage, APP_KEY/secrets, contract ABI/deployment evidence, genesis, validator keys and peer/permissioning configuration. Encrypt backups and keep off-host copies with tested retention. For node data, stop ONE node cleanly before a cold snapshot or use a storage-level consistent snapshot procedure verified for your deployment. Never run two validators with the same restored node key simultaneously.

Practice restore in an isolated network first. Verify genesis hash, chain ID, deployed bytecode and representative batch hashes, then test Laravel reads and a controlled new business transaction. Do not restore a SQL snapshot and assume it matches a newer blockchain head; reconcile operations between the two snapshot times.

If RPC stops: inspect service/logs/disk and tunnel, compare validator head heights, then restore connectivity. If quorum is lost: restore the original validators/keys and peers; do not invent a new genesis to make blocks resume. If a key is compromised: use the offline owner to revoke the app writer, rotate its runtime secret, clear Laravel config/restart workers, and audit all transactions signed by the compromised key.

## Official references

- [Besu installation](https://docs.besu-eth.org/public-networks/get-started/install/binary-distribution)
- [QBFT network creation](https://docs.besu-eth.org/private-networks/tutorials/qbft)
- [Free gas configuration](https://docs.besu-eth.org/private-networks/how-to/configure/free-gas)
- [Permissioning](https://docs.besu-eth.org/private-networks/tutorials/permissioning)
- [Laravel production deployment](https://laravel.com/framework/docs/13.x/deployment)

Consult release-specific documentation before changing the pinned runtime. Production templates must be validated against the selected release; local testing here used the existing Besu 24.8.0 dev network.
