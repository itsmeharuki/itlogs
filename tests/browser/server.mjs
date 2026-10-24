import { createReadStream, existsSync, readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, resolve, sep } from 'node:path';

// Exercise the production React/Inertia bundle without accounts, database writes,
// email, AI calls, or changes to the application's blockchain deployment.
const publicRoot = resolve('public');
const manifest = JSON.parse(
    readFileSync(resolve(publicRoot, 'build/manifest.json'), 'utf8'),
);
const entry = manifest['resources/js/app.tsx'];
const styles = manifest['resources/css/app.css'];
const mime = {
    '.js': 'text/javascript',
    '.css': 'text/css',
    '.png': 'image/png',
    '.svg': 'image/svg+xml',
    '.woff2': 'font/woff2',
};

createServer((request, response) => {
    const url = new URL(request.url, 'http://127.0.0.1');

    if (request.method === 'POST' && url.pathname === '/verify/otp/expired') {
        response.writeHead(303, { Location: '/register' });
        response.end();

        return;
    }

    const file = resolve(publicRoot, `.${decodeURIComponent(url.pathname)}`);

    if (
        file.startsWith(publicRoot + sep) &&
        existsSync(file) &&
        extname(file)
    ) {
        response.setHeader(
            'Content-Type',
            mime[extname(file)] ?? 'application/octet-stream',
        );
        createReadStream(file).pipe(response);

        return;
    }

    const role =
        request.headers.cookie?.match(
            /test_role=(farm|distributor|retailer)/,
        )?.[1] ?? 'distributor';
    const authComponents = {
        '/login': 'auth/login',
        '/register': 'auth/register',
        '/verify': 'auth/verify-otp',
    };
    const component =
        authComponents[url.pathname] ??
        (url.pathname === '/logistics'
            ? 'logistics/index'
            : url.pathname === '/logistics/inventory'
              ? 'logistics/inventory'
              : url.pathname === '/farm/batches'
                ? 'farm/batches'
                : url.pathname === '/farm/inventory'
                  ? 'farm/inventory'
                  : url.pathname === '/farm/history'
                    ? 'history/farm'
                    : url.pathname === '/retail/history'
                      ? 'history/retailer'
                      : url.pathname === '/settings/profile'
                        ? 'settings/profile'
                        : url.pathname === '/chat'
                          ? 'chat/index'
                          : 'history/distributor');
    const page = {
        component,
        url: url.pathname + url.search,
        version: 'navigation-tests',
        clearHistory: false,
        encryptHistory: false,
        props: {
            name: 'ItLogs',
            auth: {
                user: {
                    id: 1,
                    name: 'Navigation Test',
                    email: 'navigation@example.test',
                    role,
                    business_name: 'Test Business',
                    email_verified_at: '2026-01-01T00:00:00Z',
                },
                profileIncomplete: false,
            },
            sidebarOpen: true,
            errors: {},
            lockout: { locked: true, secondsRemaining: 2, maxAttempts: 3 },
            canResetPassword: true,
            email: 'n***@example.test',
            expiresInMinutes: 1,
            otpExpiresAt: new Date(Date.now() + 60000).toISOString(),
            flash: {},
            batches: [],
            myCustody: [],
            filters: Object.fromEntries(url.searchParams),
            pagination: {
                current_page: 1,
                last_page: 1,
                per_page: 15,
                total: 0,
                from: null,
                to: null,
                links: [],
            },
            inventory: { in_count: 0, on_hand: 0, out_count: 0 },
            inItems: [],
            onHandItems: [],
            outItems: [],
        },
    };

    if (request.headers['x-inertia']) {
        response.writeHead(200, {
            'Content-Type': 'application/json',
            'X-Inertia': 'true',
            Vary: 'X-Inertia',
        });
        response.end(JSON.stringify(page));

        return;
    }

    const encoded = JSON.stringify(page).replaceAll('<', '\\u003c');
    response.writeHead(200, { 'Content-Type': 'text/html' });
    response.end(
        `<!doctype html><html><head><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="stylesheet" href="/build/${styles.file}"><script type="module" src="/build/${entry.file}"></script></head><body><script type="application/json" data-page="app">${encoded}</script><div id="app"></div></body></html>`,
    );
}).listen(4179, '127.0.0.1');
