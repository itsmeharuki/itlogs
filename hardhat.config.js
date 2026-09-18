import { defineConfig } from "hardhat/config";

/**
 * Hardhat is used only as the Solidity compiler for the itLogs ledger
 * contract. Deployment is done by scripts/deploy_eggbatch.js, which talks to
 * the Besu JSON-RPC endpoint directly via ethers.
 *
 * Compile:  npx hardhat compile
 * Deploy:   node scripts/deploy_eggbatch.js
 */
export default defineConfig({
  solidity: {
    version: "0.8.24",
    settings: {
      // Hyperledger Besu's built-in dev network is a pre-Merge ethash chain, so
      // the Shanghai opcodes (notably PUSH0, which solc 0.8.24 emits by
      // default) are invalid there and make every deployment run out of gas.
      // Targeting paris keeps the bytecode deployable on the dev network.
      evmVersion: "paris",
      optimizer: {
        enabled: true,
        runs: 200,
      },
    },
  },
  paths: {
    sources: "./contracts",
    artifacts: "./artifacts",
    cache: "./cache",
  },
});
