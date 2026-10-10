#!/usr/bin/env bash
# Generates disposable keys in /tmp; never use them for a live network.
set -euo pipefail
root="$(cd "$(dirname "$0")/.." && pwd)"
validation_dir="$(mktemp -d /tmp/itlogs-qbft-check.XXXXXX)"
chmod 700 "$validation_dir"
besu operator generate-blockchain-config \
  --config-file="$root/deploy/besu/qbft-config.example.json" \
  --to="$validation_dir/networkFiles" --private-key-file-name=key
test -s "$validation_dir/networkFiles/genesis.json"
echo "QBFT generation OK (disposable files: $validation_dir)"
