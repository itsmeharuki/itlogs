# syntax=docker/dockerfile:1
#
# One-shot image that compiles and deploys the EggBatch ledger contract.
#
# Deployment talks to Besu's JSON-RPC directly through ethers, so only Node is
# needed. solc is fetched and the contract compiled at image build time, which
# means the running container never needs internet access.

FROM node:22-bookworm-slim

WORKDIR /app

# "type": "module" is required because hardhat.config.js is ESM — without it
# Node would treat it as CommonJS and fail with "require is not defined".
#
# Only hardhat and ethers are installed: pulling in the project's full frontend
# toolchain here would add minutes and hundreds of MB for no benefit.
RUN printf '{"name":"itlogs-contracts","private":true,"type":"module"}\n' > package.json \
    && npm install --no-save --no-audit --no-fund hardhat@3.16.0 ethers@6.17.0

COPY hardhat.config.js ./
COPY contracts ./contracts
COPY scripts ./scripts

# Compile now: bakes the ABI and bytecode into the image.
RUN npx hardhat compile

# The published artifact is written to a mounted volume so the application
# container can read the ABI and the deployed address.
CMD ["node", "scripts/deploy_eggbatch.js"]
