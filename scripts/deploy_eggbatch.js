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
 * Settings are resolved from the process environment first (how docker-compose
 * passes them), then from .env, then from the dev-network defaults below. The
 * pre-funded dev account key is published by Hyperledger and is only valid on
 * the local dev network.
 *
 * Writes:
 *   resources/blockchain/EggBatch.json  ABI + deployed address (the source of
 *                                       truth the backend reads)
 *   .env                                BLOCKCHAIN_CONTRACT_ADDRESS, when the
 *                                       file exists (host runs only)
 */
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { JsonRpcProvider, Wallet, ContractFactory, formatEther } from "ethers";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const envPath = resolve(root, ".env");
const artifactOut = resolve(root, "resources/blockchain/EggBatch.json");
const force = process.argv.includes("--force");

/** Hyperledger's pre-funded dev-network account. Not a secret; dev only. */
const DEV_DEFAULTS = {
  BLOCKCHAIN_RPC_URL: "http://127.0.0.1:8545",
  BLOCKCHAIN_CHAIN_ID: "1337",
  BLOCKCHAIN_FROM_ADDRESS: "0xfe3b557e8fb62b89f4916b721be55ceb828dbd73",
  BLOCKCHAIN_PRIVATE_KEY: "0x8f2a55949038a9610f50fb23b5883af3b4ecb3c3bb792cbcefbd1542c692be63",
};

/** Only the connection settings are defaulted; the address is always written. */
const CONNECTION_KEYS = Object.keys(DEV_DEFAULTS);

function readEnvFile() {
  if (!existsSync(envPath)) {
    return {};
  }

  const values = {};

  for (const line of readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const match = /^([A-Z0-9_]+)=(.*)$/.exec(line.trim());
    if (match) {
      values[match[1]] = match[2].trim().replace(/^["']|["']$/g, "");
    }
  }

  return values;
}

const envFile = readEnvFile();

/** Process environment wins, so containers can override the checked-in file. */
function setting(key) {
  return process.env[key]?.trim() || envFile[key]?.trim() || DEV_DEFAULTS[key] || "";
}

/**
 * Insert or replace `KEY=value` lines, leaving every other line untouched.
 * Creates the file (with the connection settings) when absent.
 */
function upsertEnv(changes) {
  const lines = existsSync(envPath) ? readFileSync(envPath, "utf8").split(/\r?\n/) : [];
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

  writeFileSync(envPath, updated.join("\n"));
}

/**
 * On a host run, fill in any connection settings the app still needs. Container
 * runs get these from docker-compose instead, so nothing is written there.
 */
function provisionEnvDefaults() {
  if (!existsSync(envPath)) {
    return;
  }

  const missing = Object.fromEntries(
    CONNECTION_KEYS.filter((key) => (envFile[key] ?? "") === "").map((key) => [key, DEV_DEFAULTS[key]]),
  );

  if (Object.keys(missing).length === 0) {
    return;
  }

  upsertEnv(missing);
  Object.assign(envFile, missing);
  console.log(`Provisioned .env defaults: ${Object.keys(missing).join(", ")}`);
}

/** The address already recorded in a previous deploy, if any. */
function publishedContract() {
  if (!existsSync(artifactOut)) {
    return null;
  }

  try {
    const published = JSON.parse(readFileSync(artifactOut, "utf8"));

    return typeof published.address === "string" && published.address !== "" ? published : null;
  } catch {
    return null;
  }
}

async function main() {
  provisionEnvDefaults();

  const rpcUrl = setting("BLOCKCHAIN_RPC_URL");
  const chainId = Number(setting("BLOCKCHAIN_CHAIN_ID"));
  const privateKey = setting("BLOCKCHAIN_PRIVATE_KEY");
  const gasLimit = BigInt(setting("BLOCKCHAIN_GAS_LIMIT") || 3_000_000);

  if (!privateKey) {
    throw new Error(
      "BLOCKCHAIN_PRIVATE_KEY is not set. It must be the funded account that " +
        "pays for anchoring transactions.",
    );
  }

  const provider = new JsonRpcProvider(rpcUrl, { chainId, name: "besu" }, { staticNetwork: true });

  let liveChainId;
  try {
    liveChainId = Number((await provider.getNetwork()).chainId);
  } catch (error) {
    throw new Error(
      `Cannot reach a Besu node at ${rpcUrl} (${error.message}).\n` +
        "Start the node first: docker compose up -d besu, then retry.",
    );
  }

  if (liveChainId !== chainId) {
    throw new Error(
      `Chain ID mismatch: the node reports ${liveChainId} but BLOCKCHAIN_CHAIN_ID is ${chainId}. ` +
        "Besu rejects transactions signed for a different chain.",
    );
  }

  // Deploying again would leave the app pointing at a brand new contract and
  // orphan the anchors already on the old one, so skip when still live.
  const existing = publishedContract();

  if (existing && !force) {
    const code = await provider.getCode(existing.address);

    if (code && code !== "0x") {
      console.log("EggBatch is already deployed — nothing to do.");
      console.log(`  contract : ${existing.address}`);
      console.log(`  chainId  : ${existing.chainId}`);
      console.log("  Re-run with --force to deploy a fresh instance.");
      return;
    }

    console.log("Previous contract is gone from this chain — deploying a new one.");
  }

  const artifactPath = resolve(root, "artifacts/contracts/EggBatch.sol/EggBatch.json");
  if (!existsSync(artifactPath)) {
    throw new Error("Artifact missing — run `npx hardhat compile` first.");
  }

  const artifact = JSON.parse(readFileSync(artifactPath, "utf8"));
  const wallet = new Wallet(privateKey, provider);

  const balance = await provider.getBalance(wallet.address);

  console.log("Deploying EggBatch");
  console.log(`  rpc      : ${rpcUrl}`);
  console.log(`  chainId  : ${chainId}`);
  console.log(`  account  : ${wallet.address}`);
  console.log(`  balance  : ${formatEther(balance)} ETH`);

  if (balance === 0n) {
    throw new Error(
      `Account ${wallet.address} has no balance on chain ${chainId}. ` +
        "Use the pre-funded Besu dev account (0xfe3b557e8fb62b89f4916b721be55ceb828dbd73).",
    );
  }

  const factory = new ContractFactory(artifact.abi, artifact.bytecode, wallet);

  // Gas is free on the dev network, so anchoring costs nothing.
  const contract = await factory.deploy({ gasLimit, gasPrice: 0n });

  console.log(`  tx       : ${contract.deploymentTransaction().hash}`);
  await contract.waitForDeployment();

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
        abi: artifact.abi,
      },
      null,
      4,
    )}\n`,
  );

  console.log("  published: resources/blockchain/EggBatch.json");

  if (existsSync(envPath)) {
    upsertEnv({ BLOCKCHAIN_USE_REAL: "true", BLOCKCHAIN_CONTRACT_ADDRESS: address });
    console.log("  .env     : BLOCKCHAIN_USE_REAL=true");
    console.log(`  .env     : BLOCKCHAIN_CONTRACT_ADDRESS=${address}`);
  } else {
    // Container runs keep the address in the published artifact instead, which
    // the backend reads directly — nothing else to do here.
    console.log("  .env     : not present, address recorded in the artifact only");
  }

  console.log("\nDone — the backend is now wired to this contract.");
}

main().catch((error) => {
  console.error(`\nDeployment failed: ${error.message}`);
  process.exit(1);
});
