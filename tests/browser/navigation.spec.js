import { expect, test } from '@playwright/test';

async function expectActive(page, href, mobile) {
    const active = mobile
        ? page.locator(
              'nav[aria-label="Main navigation"] a[aria-current="page"]',
          )
        : page.locator('[data-sidebar="menu-button"][data-active="true"]');
    await expect(active).toHaveCount(1);

    if (!mobile && href.startsWith('/settings')) {
        await expect(active).toContainText('Settings');
        await expect(
            page.locator(
                '[data-sidebar="menu-sub-button"][data-active="true"]',
            ),
        ).toHaveAttribute('href', href);

        return;
    }

    await expect(active).toHaveAttribute('href', href);
}

for (const [role, paths] of [
    [
        'distributor',
        ['/logistics', '/logistics/inventory', '/logistics/history'],
    ],
    ['farm', ['/farm/batches', '/farm/inventory', '/farm/history']],
    ['retailer', ['/retail/history', '/settings/profile']],
]) {
    test(`${role} highlight follows navigation, filters, reload, and browser history`, async ({
        page,
        context,
        isMobile,
    }) => {
        const errors = [];
        page.on('pageerror', (error) => errors.push(error.message));
        await context.addCookies([
            { name: 'test_role', value: role, url: 'http://127.0.0.1:4179' },
        ]);
        await page.goto(paths[0]);
        await expectActive(page, paths[0], isMobile);
        await page.evaluate(() => {
            window.navigationTestMarker = true;
        });

        for (const href of paths.slice(1)) {
            if (role === 'retailer' && !isMobile) {
                await page
                    .getByRole('button', { name: 'Settings', exact: true })
                    .click();
            }

            await page.locator(`a[href="${href}"]:visible`).first().click();
            await expect(page).toHaveURL(new RegExp(`${href}$`));
            await expectActive(page, href, isMobile);
            expect(await page.evaluate(() => window.navigationTestMarker)).toBe(
                true,
            );
        }

        await page.goBack();
        await expectActive(page, paths.at(-2), isMobile);
        await page.goForward();
        await expectActive(page, paths.at(-1), isMobile);
        await page.reload();
        await expectActive(page, paths.at(-1), isMobile);

        if (role !== 'retailer') {
            await page
                .getByRole('textbox', { name: 'Search history' })
                .fill('FLOCK-TEST');
            await expect(page).toHaveURL(/search=FLOCK-TEST/);
            await expectActive(page, paths.at(-1), isMobile);
        }

        expect(errors).toEqual([]);
    });
}

test('settings highlights exactly the selected child after an Inertia visit', async ({
    page,
    isMobile,
}) => {
    if (isMobile) {
        await page.goto('/settings/profile?tab=business');
        await expectActive(page, '/settings/profile', true);
        await expect(
            page.getByRole('heading', { name: 'Business & location' }),
        ).toBeVisible();
        await page.getByRole('link', { name: 'Personal', exact: true }).click();
        await expect(
            page.getByRole('heading', { name: 'Personal information' }),
        ).toBeVisible();
        await expectActive(page, '/settings/profile', true);

        return;
    }

    await page.goto('/logistics');
    await page.locator('a[href="/logistics/history"]:visible').first().click();
    await expectActive(page, '/logistics/history', false);
    await page.getByRole('button', { name: 'Settings', exact: true }).click();
    await page
        .getByRole('link', { name: 'Business', exact: true })
        .first()
        .click();
    await expect(page).toHaveURL(/tab=business/);
    await expect(
        page.locator('[data-sidebar="menu-sub-button"][data-active="true"]'),
    ).toHaveAttribute('href', '/settings/profile?tab=business');
    await page
        .getByRole('link', { name: 'Personal Info', exact: true })
        .first()
        .click();
    await expect(
        page.locator('[data-sidebar="menu-sub-button"][data-active="true"]'),
    ).toHaveAttribute('href', '/settings/profile');
});

test('distributor history remains highlighted on a trailing slash URL', async ({
    page,
    isMobile,
}) => {
    await page.goto('/logistics/history/?page=2&search=FLOCK');
    await expectActive(page, '/logistics/history', isMobile);
});
