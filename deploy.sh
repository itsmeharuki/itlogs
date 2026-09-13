#!/bin/bash
# ============================================================
# ITLOGS DEPLOY SCRIPT - Hostinger Git Deploy
# ============================================================
# This script runs automatically on Hostinger after git pull.
# It handles: composer install, npm build, caching.
# ============================================================

set -e

echo "🚀 Starting ItLogs deployment..."

# Navigate to project root (where this script lives)
cd "$(dirname "$0")"

# ---- 1. Install PHP dependencies ----
echo "📦 Installing composer dependencies..."
composer install --no-dev --optimize-autoloader --no-interaction --no-progress --no-scripts --ignore-platform-reqs 2>&1

# ---- 1b. Clear stale bootstrap caches ----
# laravel/boost is in require-dev, so it's not installed on production (--no-dev).
# But bootstrap/cache/packages.php may still reference BoostServiceProvider from
# a previous local deployment. This causes a PHP fatal error on every page load.
echo "🧹 Clearing stale bootstrap caches..."
rm -f bootstrap/cache/services.php bootstrap/cache/packages.php

# ---- 2. Frontend assets ----
# Build locally before push. Hostinger has no Node.js.
echo "⏭️ Skipping npm (build locally before push)"

# ---- 3. Environment setup ----
echo "⚙️ Setting up environment..."

# Copy .env if it doesn't exist (first deploy)
if [ ! -f .env ]; then
    cp .env.production .env
    echo "📋 Created .env from .env.production template"
    echo "⚠️  IMPORTANT: Edit .env via Hostinger File Manager with your actual DB credentials!"
fi

# Generate app key if empty
if grep -q "APP_KEY=$" .env 2>/dev/null || grep -q "APP_KEY=\n" .env 2>/dev/null; then
    php artisan key:generate --force 2>&1
    echo "🔑 Generated new APP_KEY"
fi

# ---- 3b. Blockchain configuration reminder ----
echo "🔗 Checking blockchain configuration..."
if grep -q "BLOCKCHAIN_USE_REAL=true" .env 2>/dev/null; then
    RPC_URL=$(grep BLOCKCHAIN_RPC_URL .env 2>/dev/null | cut -d'=' -f2)
    CONTRACT_ADDRESS=$(grep BLOCKCHAIN_CONTRACT_ADDRESS .env 2>/dev/null | cut -d'=' -f2)
    if [ -z "$RPC_URL" ]; then
        echo "⚠️  WARNING: BLOCKCHAIN_USE_REAL is true but BLOCKCHAIN_RPC_URL is not set in .env!"
    fi
    if [ -z "$CONTRACT_ADDRESS" ]; then
        echo "⚠️  WARNING: BLOCKCHAIN_USE_REAL is true but BLOCKCHAIN_CONTRACT_ADDRESS is not set in .env!"
    fi
fi

# ---- 4. Storage symlink ----
echo "🔗 Setting up storage symlink..."
php artisan storage:link --force 2>&1 || true

# ---- 5. Cache everything (performance) ----
echo "⚡ Caching configuration..."
php artisan config:cache 2>&1
php artisan route:cache 2>&1
php artisan view:cache 2>&1
php artisan event:cache 2>&1

# ---- 6. Clear old cache ----
echo "🧹 Cleaning up..."
php artisan cache:clear 2>&1 || true

# ---- 7. Fix permissions ----
echo "🔒 Fixing permissions..."
chmod -R 775 storage bootstrap/cache 2>&1 || true
chgrp -R www-data storage bootstrap/cache 2>&1 || true

echo ""
echo "✅ Deployment complete!"
echo "   Database: Shared (local + production)"
echo "   URL: $(grep APP_URL .env | cut -d'=' -f2)"
echo ""
echo "⚠️  Remember: Run 'php artisan migrate' LOCALLY if you have new migrations."
echo "   The shared database will update on both local and production."
