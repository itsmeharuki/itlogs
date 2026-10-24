import assert from 'node:assert/strict';
import test from 'node:test';
import { matchesUrl, urlPath } from '../../resources/js/lib/current-url.ts';

for (const path of [
    '/logistics',
    '/logistics/inventory',
    '/logistics/history',
    '/farm/batches',
    '/farm/inventory',
    '/farm/history',
    '/retail/history',
]) {
    test(`${path} remains selected with filters, pagination, and trailing slashes`, () => {
        for (const current of [
            path,
            `${path}/`,
            `${path}?search=flock&page=2`,
            `https://itlogs.test${path}#batches`,
        ]) {
            assert.equal(matchesUrl(path, current), true);
            assert.equal(
                matchesUrl({ url: path, method: 'get' }, current),
                true,
            );
        }
    });
}

test('distributor home is inactive on inventory and history', () => {
    for (const path of ['/logistics/inventory', '/logistics/history']) {
        assert.equal(matchesUrl('/logistics', path), false);
    }
});

test('parent matching respects whole path segments and the root page', () => {
    assert.equal(
        matchesUrl('/settings', '/settings/profile', { parent: true }),
        true,
    );
    assert.equal(
        matchesUrl('/settings', '/settings-other', { parent: true }),
        false,
    );
    assert.equal(
        matchesUrl('/', '/logistics/history', { parent: true }),
        false,
    );
});

test('settings selects exactly one child including Wayfinder URLs', () => {
    const children = [
        '/settings/profile',
        '/settings/profile?tab=business',
        '/settings/profile?tab=password',
        '/settings/profile?tab=delete',
    ];

    for (const current of children) {
        assert.deepEqual(
            children.filter((href) =>
                matchesUrl({ url: href, method: 'get' }, current, {
                    query: true,
                }),
            ),
            [current],
        );
    }

    assert.equal(
        matchesUrl(
            '/settings/profile?tab=business&mode=edit',
            '/settings/profile?mode=edit&tab=business',
            { query: true },
        ),
        true,
    );
});

test('absolute URLs, anchors, malformed URLs, and path normalization', () => {
    assert.equal(
        matchesUrl(
            'https://itlogs.test/logistics/history',
            '/logistics/history?search=egg',
        ),
        true,
    );
    assert.equal(
        matchesUrl('/logistics/history#batches', '/logistics/history'),
        true,
    );
    assert.equal(matchesUrl('http://[invalid', '/logistics/history'), false);
    assert.equal(
        urlPath('/logistics/history/?page=2#batches'),
        '/logistics/history',
    );
    assert.equal(urlPath('/'), '/');
});
