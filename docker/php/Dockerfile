# syntax=docker/dockerfile:1

# =============================================================================
# itLogs application image (Laravel + Inertia/React)
#
# The frontend build needs PHP as well as Node: the wayfinder Vite plugin runs
# `php artisan wayfinder:generate` to emit resources/js/{actions,routes}, which
# the React pages import and which are not committed to git. That is why the
# assets are built on a PHP base image rather than a plain node image.
# =============================================================================

# -----------------------------------------------------------------------------
# Shared PHP base: every extension the application actually needs.
#
#   gmp         paragonie/ecc, used by kornrunner/ethereum-offline-raw-tx to
#               sign blockchain transactions (missing it = signing fails)
#   pdo_mysql   database driver
#   mbstring    framework + web3p/rlp + kornrunner/rlp
#   dom         tijsverkoyen/css-to-inline-styles (mail), laravel/framework
#   curl        guzzle (OpenRouter and other outbound HTTP)
#   iconv       bacon/bacon-qr-code (Fortify two-factor QR codes)
#   zip         composer / Flysystem archives
#   opcache     production performance
#   bcmath      large-number helpers
# -----------------------------------------------------------------------------
FROM php:8.4-fpm-bookworm AS php-base

RUN apt-get update \
    && apt-get install -y --no-install-recommends \
        libgmp-dev \
        libpng-dev \
        libzip-dev \
        libonig-dev \
        libxml2-dev \
        libcurl4-openssl-dev \
        unzip \
        git \
    && docker-php-ext-install -j"$(nproc)" \
        gmp \
        pdo_mysql \
        mbstring \
        dom \
        curl \
        zip \
        bcmath \
        opcache \
    && apt-get purge -y --auto-remove \
    && rm -rf /var/lib/apt/lists/*

COPY docker/php/php.ini /usr/local/etc/php/conf.d/99-itlogs.ini

# -----------------------------------------------------------------------------
# Build stage: PHP dependencies + compiled frontend assets.
# -----------------------------------------------------------------------------
FROM php-base AS builder

# Node 22 on Debian (glibc). The lockfile pins the *-linux-x64-gnu builds of
# rollup, tailwind oxide and lightningcss, so an Alpine/musl image would fail.
COPY --from=node:22-bookworm-slim /usr/local/bin/node /usr/local/bin/node
COPY --from=node:22-bookworm-slim /usr/local/lib/node_modules /usr/local/lib/node_modules
RUN ln -s /usr/local/lib/node_modules/npm/bin/npm-cli.js /usr/local/bin/npm \
    && ln -s /usr/local/lib/node_modules/npm/bin/npx-cli.js /usr/local/bin/npx

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

WORKDIR /var/www/html

# Composer first so the dependency layer is cached independently of app code.
COPY composer.json composer.lock ./
RUN composer install \
        --no-dev \
        --no-interaction \
        --no-progress \
        --no-scripts \
        --prefer-dist \
        --optimize-autoloader

COPY . .

# `php artisan wayfinder:generate` boots the framework, so it needs an app key.
# This placeholder is build-time only and is replaced at runtime by the real
# APP_KEY from the environment.
ENV APP_KEY=base64:AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=

RUN php artisan wayfinder:generate --with-form \
    && npm ci \
    && npm run build \
    && composer dump-autoload --optimize --no-dev --classmap-authoritative \
    && rm -rf node_modules

# -----------------------------------------------------------------------------
# Runtime stage: PHP-FPM only — no Node, no build tooling.
# -----------------------------------------------------------------------------
FROM php-base AS runtime

WORKDIR /var/www/html

COPY --from=builder /var/www/html /var/www/html
COPY docker/php/entrypoint.sh /usr/local/bin/entrypoint
RUN chmod +x /usr/local/bin/entrypoint \
    && mkdir -p storage/framework/{cache,sessions,views} storage/logs bootstrap/cache \
    && chown -R www-data:www-data storage bootstrap/cache \
    && php artisan storage:link || true

# The compiled assets live here; nginx mounts this volume read-only.
VOLUME ["/var/www/html/public", "/var/www/html/storage"]

ENTRYPOINT ["entrypoint"]
CMD ["php-fpm"]
