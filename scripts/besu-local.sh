#!/usr/bin/env bash
# Run inside Linux/WSL. Existing native WSL data is reused; never reset here.
set -euo pipefail
action="${1:-status}"
data="${BESU_DATA_PATH:-$HOME/besu-data-dev}"
rpc="http://127.0.0.1:8545"
case "$data" in /mnt/*) echo 'Use a native Linux data directory, not /mnt/*.' >&2; exit 1;; esac
probe() { curl --fail --silent --max-time 3 -H 'Content-Type: application/json' --data '{"jsonrpc":"2.0","method":"eth_chainId","params":[],"id":1}' "$rpc"; }
case "$action" in
  start)
    if probe >/dev/null 2>&1; then echo 'RPC already running; run npm run blockchain:check from the project.'; exit 0; fi
    command -v besu >/dev/null
    mkdir -p "$data"
    if [[ -f "$data/itlogs.pid" ]] && kill -0 "$(cat "$data/itlogs.pid")" 2>/dev/null; then
      echo 'Managed Besu process is still running. Inspect its log before restarting.' >&2; exit 1
    fi
    nohup besu --network=dev --miner-enabled \
      --miner-coinbase=0xfe3b557e8fb62b89f4916b721be55ceb828dbd73 \
      --rpc-http-enabled --rpc-http-host=127.0.0.1 --rpc-http-port=8545 \
      --rpc-http-api=ETH,NET,WEB3 --host-allowlist=localhost,127.0.0.1 \
      --p2p-enabled=false --min-gas-price=0 --data-path="$data" \
      >>"$data/itlogs-console.log" 2>&1 </dev/null &
    echo "$!" > "$data/itlogs.pid"
    echo "Starting Besu PID $(cat "$data/itlogs.pid"); log: $data/itlogs-console.log"
    ;;
  status) probe; echo ;;
  logs) tail -n 60 "$data/itlogs-console.log" ;;
  stop)
    [[ -f "$data/itlogs.pid" ]] || { echo 'No managed PID file; nothing stopped.'; exit 0; }
    pid="$(cat "$data/itlogs.pid")"
    [[ "$pid" =~ ^[0-9]+$ ]] || { echo 'Invalid PID'; exit 1; }
    if [[ -r "/proc/$pid/cmdline" ]]; then
      command_line="$(tr '\0' ' ' < "/proc/$pid/cmdline")"
      [[ "$command_line" == *org.hyperledger.besu.Besu* && "$command_line" == *"--data-path=$data"* ]] || { echo 'PID belongs to another process; refusing to stop.'; exit 1; }
      kill -TERM "$pid"
      echo 'Graceful shutdown requested. Wait for process exit before restarting or backing up.'
    else echo 'Managed process has already stopped.'; fi
    ;;
  *) echo 'Usage: bash scripts/besu-local.sh start|status|logs|stop'; exit 2 ;;
esac
