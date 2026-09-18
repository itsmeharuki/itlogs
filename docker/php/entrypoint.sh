#!/usr/bin/env bash
#
# itLogs container entrypoint.
#
# Runs on every container start and is safe to repeat: it waits for the
# database, applies migrations, warms the production caches, then hands off to
# the CMD (php-fpm). Any failure here stops the container loudly rather than
# letting it serve broken requests.
set -euo pipefail

log() { echo "[itlogs] $*"; }

# ---------------------------------------------------------------------------
# Fail fast on a missing app key, instead of Laravel throwing "No application
# encryption key has been specified" on the first request.
# ---------------------------------------------------------------------------
if [ -z "${APP_KEY:-}" ]; then
    cat >&2 <<'MSG'
[itlogs] APP_KEY is empty.

Generate one and put it in the .env file next to docker-compose.yml:

    docker compose run --rm --no-deps --entrypoint php app artisan key:generate --show

then set APP_KEY=<output> in .env and start the stack again.
MSG
    exit 1
fi

# ---------------------------------------------------------------------------
# Wait for MySQL. A TCP probe is enough and avoids needing a mysql client.
# ---------------------------------------------------------------------------
if [ "${DB_CONNECTION:-}" = "mysql" ]; then
    log "waiting for database at ${DB_HOST:-mysql}:${DB_PORT:-3306} ..."

    ready=0
    for _ in $(seq 1 60); do
        if php -r 'exit(@fsockopen(getenv("DB_HOST") ?: "mysql", (int) (getenv("DB_PORT") ?: 3306)) ? 0 : 1);' 2>/dev/null; then
            ready=1
            break
        fi
        sleep 2
    done

    if [ "$ready" -ne 1 ]; then
        log "database did not become reachable in time" >&2
        exit 1
    fi

    log "database is reachable"
fi

cd /var/www/html

# ---------------------------------------------------------------------------
# Apply migrations. --force is required because APP_ENV=production.
# ---------------------------------------------------------------------------
if [ "${SKIP_MIGRATIONS:-false}" != "true" ]; then
    log "running migrations"
    php artisan migrate --force --no-interaction
fi

# ---------------------------------------------------------------------------
# Warm the caches. config:cache is rebuilt on every start so that environment
# changes take effect; the others are cheap.
# ---------------------------------------------------------------------------
log "warming caches"
php artisan config:cache --no-interaction
php artisan route:cache --no-interaction
php artisan view:cache --no-interaction
php artisan storage:link --force --no-interaction >/dev/null 2>&1 || true

chown -R www-data:www-data storage bootstrap/cache 2>/dev/null || true

log "starting: $*"
exec "$@"
