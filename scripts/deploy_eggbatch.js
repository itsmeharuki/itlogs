/**
 * Deploy the EggBatch ledger contract to a running Besu node.
 *
 * The node must already be running. Nothing is compiled here — run
 * `npx hardhat compile` first.
 *
 *   npx hardhat compile
 *   node scripts/deploy_eggbatch.js            # skips if already deployed
 *   node scripts/deploy_eggbatch.js --force    # always deploys again
 *
 * Settings are resolved from process environment, then BLOCKCHAIN_ENV_FILE/.env.
 * The public signing-key fallback requires --dev. The
 * pre-funded dev account key is published by Hyperledger and is only valid on
 * the local dev network.
 *
 * Writes:
 *   BLOCKCHAIN_ARTIFACT_PATH (default resources/blockchain/EggBatch.json)
 *                                       ABI + deployed address (the source of
 *                                       truth the backend reads)
 *   .env                                BLOCKCHAIN_CONTRACT_ADDRESS, when the
 *                                       file exists (host runs only)
 */
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
    JsonRpcProvider,
    Wallet,
    ContractFactory,
    Contract,
    FetchRequest,
    formatEther,
    keccak256,
} from 'ethers';
import {
    envPath as selectedEnvPath,
    artifactPath as selectedArtifactPath,
} from './blockchain-config.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const envPath = selectedEnvPath;
const artifactOut = selectedArtifactPath;
const force = process.argv.includes('--force');

/** Hyperledger's pre-funded dev-network account. Not a secret; dev only. */
const DEV_DEFAULTS = {
    BLOCKCHAIN_RPC_URL: 'http://127.0.0.1:8545',
    BLOCKCHAIN_CHAIN_ID: '1337',
    BLOCKCHAIN_FROM_ADDRESS: '0xfe3b557e8fb62b89f4916b721be55ceb828dbd73',
    BLOCKCHAIN_PRIVATE_KEY:
        '0x8f2a55949038a9610f50fb23b5883af3b4ecb3c3bb792cbcefbd1542c692be63',
};

/** Only the connection settings are defaulted; the address is always written. */
const CONNECTION_KEYS = Object.keys(DEV_DEFAULTS);

function readEnvFile() {
    if (!existsSync(envPath)) {
        return {};
    }

    const values = {};

    for (const line of readFileSync(envPath, 'utf8').split(/\r?\n/)) {
        const match = /^([A-Z0-9_]+)=(.*)$/.exec(line.trim());

        if (match) {
            values[match[1]] = match[2].trim().replace(/^["']|["']$/g, '');
        }
    }

    return values;
}

const envFile = readEnvFile();

/** Process environment wins, so containers can override the checked-in file. */
function setting(key) {
    const value = process.env[key] ?? envFile[key];

    if (value?.trim()) {
        return value.trim();
    }

    if (key === 'BLOCKCHAIN_PRIVATE_KEY' && !process.argv.includes('--dev')) {
        return '';
    }

    return DEV_DEFAULTS[key] || '';
}

/**
 * Insert or replace `KEY=value` lines, leaving every other line untouched.
 * Creates the file (with the connection settings) when absent.
 */
function upsertEnv(changes) {
    const lines = existsSync(envPath)
        ? readFileSync(envPath, 'utf8').split(/\r?\n/)
        : [];
    const remaining = new Map(Object.entries(changes));

    const updated = lines.map((line) => {
        const key = /^([A-Z0-9_]+)=/.exec(line.trim())?.[1];

        if (key && remaining.has(key)) {
            const value = remaining.get(key);
            remaining.delete(key);

            return `${key}=${value}`;
        }

        return line;
    });

    for (const [key, value] of remaining) {
        updated.push(`${key}=${value}`);
    }

    writeFileSync(envPath, updated.join('\n'));
}

/**
 * On a host run, persist the verified connection settings. Container
 * runs get these from docker-compose instead, so nothing is written there.
 */
function provisionEnvDefaults() {
    if (!existsSync(envPath)) {
        return;
    }

    const missing = Object.fromEntries(
        CONNECTION_KEYS.map((key) => [key, setting(key)]),
    );

    if (Object.keys(missing).length === 0) {
        return;
    }

    upsertEnv(missing);
    Object.assign(envFile, missing);
    console.log(
        'Saved verified blockchain connection settings (key values omitted).',
    );
}

/** The address already recorded in a previous deploy, if any. */
function publishedContract() {
    if (!existsSync(artifactOut)) {
        return null;
    }

    try {
        const published = JSON.parse(readFileSync(artifactOut, 'utf8'));

        return typeof published.address === 'string' && published.address !== ''
            ? published
            : null;
    } catch {
        return null;
    }
}

async function main() {
    const rpcUrl = setting('BLOCKCHAIN_RPC_URL');
    const chainId = Number(setting('BLOCKCHAIN_CHAIN_ID'));
    const privateKey = setting('BLOCKCHAIN_PRIVATE_KEY');
    const gasLimit = BigInt(setting('BLOCKCHAIN_GAS_LIMIT') || 3_000_000);

    if (!privateKey) {
        throw new Error(
            'BLOCKCHAIN_PRIVATE_KEY is not set. It must be the funded account that ' +
                'pays for anchoring transactions.',
        );
    }

    if (
        setting('APP_ENV') === 'production' &&
        privateKey.replace(/^0x/, '').toLowerCase() ===
            DEV_DEFAULTS.BLOCKCHAIN_PRIVATE_KEY.slice(2)
    ) {
        throw new Error(
            'Production cannot use the public Besu development key.',
        );
    }

    if (
        process.argv.includes('--dev') &&
        (chainId !== 1337 ||
            !['127.0.0.1', 'localhost', 'besu'].includes(
                new URL(rpcUrl).hostname,
            ))
    ) {
        throw new Error('--dev requires a local chain 1337 endpoint.');
    }

    const request = new FetchRequest(rpcUrl);
    request.timeout = 10000;
    const provider = new JsonRpcProvider(
        request,
        { chainId, name: 'besu' },
        { staticNetwork: true },
    );
    const wallet = new Wallet(privateKey, provider);

    if (
        wallet.address.toLowerCase() !==
        setting('BLOCKCHAIN_FROM_ADDRESS').toLowerCase()
    ) {
        throw new Error(
            'BLOCKCHAIN_FROM_ADDRESS does not match the signing key.',
        );
    }

    let liveChainId;

    try {
        liveChainId = Number(await provider.send('eth_chainId', []));
    } catch (error) {
        throw new Error(
            `Cannot reach a Besu node at ${rpcUrl} (${error.message}).\n` +
                'Start the node first: docker compose up -d besu, then retry.',
        );
    }

    if (liveChainId !== chainId) {
        throw new Error(
            `Chain ID mismatch: the node reports ${liveChainId} but BLOCKCHAIN_CHAIN_ID is ${chainId}. ` +
                'Besu rejects transactions signed for a different chain.',
        );
    }

    // Deploying again would leave the app pointing at a brand new contract and
    // orphan the anchors already on the old one, so skip when still live.
    const existing = publishedContract();
    const configuredAddress = setting('BLOCKCHAIN_CONTRACT_ADDRESS');

    if (
        !force &&
        configuredAddress &&
        configuredAddress.toLowerCase() !== existing?.address?.toLowerCase()
    ) {
        throw new Error(
            'Environment and artifact addresses differ; restore/reconcile deployment metadata first.',
        );
    }

    if (existing && !force) {
        if (existing.chainId !== chainId) {
            throw new Error(
                'Artifact belongs to a different chain; use a separate BLOCKCHAIN_ARTIFACT_PATH.',
            );
        }

        const code = await provider.getCode(existing.address);

        if (code && code !== '0x') {
            await new Contract(
                existing.address,
                existing.abi,
                provider,
            ).totalBatches();

            if (
                existing.runtimeCodeHash &&
                existing.runtimeCodeHash !== keccak256(code)
            ) {
                throw new Error('Published runtime bytecode hash mismatch.');
            }

            const compiledPath = resolve(
                root,
                'artifacts/contracts/EggBatch.sol/EggBatch.json',
            );

            if (
                existsSync(compiledPath) &&
                JSON.parse(
                    readFileSync(compiledPath, 'utf8'),
                ).deployedBytecode.toLowerCase() !== code.toLowerCase()
            ) {
                console.warn(
                    'Existing bytecode differs from compiled source; no automatic upgrade. See the migration guide.',
                );
            }

            provisionEnvDefaults();
            upsertEnvIfPresent(existing.address);
            console.log('EggBatch is already deployed — nothing to do.');
            console.log(`  contract : ${existing.address}`);
            console.log(`  chainId  : ${existing.chainId}`);
            console.log('  Re-run with --force to deploy a fresh instance.');

            return;
        }

        throw new Error(
            'Recorded contract is missing. Verify RPC/data directory. --force creates an empty ledger.',
        );
    }

    const artifactPath = resolve(
        root,
        'artifacts/contracts/EggBatch.sol/EggBatch.json',
    );

    if (!existsSync(artifactPath)) {
        throw new Error('Artifact missing — run `npx hardhat compile` first.');
    }

    const artifact = JSON.parse(readFileSync(artifactPath, 'utf8'));

    const balance = await provider.getBalance(wallet.address);

    console.log('Deploying EggBatch');
    console.log(`  rpc      : ${rpcUrl}`);
    console.log(`  chainId  : ${chainId}`);
    console.log(`  account  : ${wallet.address}`);
    console.log(`  balance  : ${formatEther(balance)} ETH`);

    if (balance === 0n && chainId === 1337) {
        throw new Error(
            `Account ${wallet.address} has no balance on chain ${chainId}. ` +
                'Use the pre-funded Besu dev account (0xfe3b557e8fb62b89f4916b721be55ceb828dbd73).',
        );
    }

    const factory = new ContractFactory(
        artifact.abi,
        artifact.bytecode,
        wallet,
    );

    if (existing) {
        writeFileSync(
            `${artifactOut}.${Date.now()}.backup.json`,
            readFileSync(artifactOut),
        );
    }

    // Gas is free on the dev network, so anchoring costs nothing.
    const contract = await factory.deploy({ gasLimit, gasPrice: 0n });

    console.log(`  tx       : ${contract.deploymentTransaction().hash}`);
    const receipt = await provider.waitForTransaction(
        contract.deploymentTransaction().hash,
        1,
        120000,
    );

    if (!receipt || receipt.status !== 1) {
        throw new Error(
            'Deployment failed/timed out; inspect the transaction before retrying.',
        );
    }

    const address = await contract.getAddress();
    console.log(`  contract : ${address}`);

    mkdirSync(dirname(artifactOut), { recursive: true });
    writeFileSync(
        artifactOut,
        `${JSON.stringify(
            {
                contractName: artifact.contractName,
                address,
                chainId,
                deployedAt: new Date().toISOString(),
                transactionHash: receipt.hash,
                blockNumber: receipt.blockNumber,
                deployer: wallet.address,
                runtimeCodeHash: keccak256(await provider.getCode(address)),
                abi: artifact.abi,
            },
            null,
            4,
        )}\n`,
    );

    console.log(`  published: ${artifactOut}`);

    if (existsSync(envPath)) {
        provisionEnvDefaults();
        upsertEnv({
            BLOCKCHAIN_USE_REAL: 'true',
            BLOCKCHAIN_CONTRACT_ADDRESS: address,
        });
        console.log('  .env     : BLOCKCHAIN_USE_REAL=true');
        console.log(`  .env     : BLOCKCHAIN_CONTRACT_ADDRESS=${address}`);
    } else {
        // Container runs keep the address in the published artifact instead, which
        // the backend reads directly — nothing else to do here.
        console.log(
            '  .env     : not present, address recorded in the artifact only',
        );
    }

    console.log('\nDone — the backend is now wired to this contract.');
}

function upsertEnvIfPresent(address) {
    if (existsSync(envPath)) {
        upsertEnv({
            BLOCKCHAIN_USE_REAL: 'true',
            BLOCKCHAIN_CONTRACT_ADDRESS: address,
        });
    }
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(`\nDeployment failed: ${error.message}`);
        process.exit(1);
    });
