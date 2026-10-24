import { expect, test } from '@playwright/test';

test('login unlocks when the server-provided countdown ends', async ({
    page,
}) => {
    await page.clock.install();
    await page.goto('/login');
    const submit = page.locator('[data-test="login-button"]');
    await expect(submit).toBeDisabled();
    await page.clock.fastForward(3000);
    await expect(submit).toBeEnabled();
    await expect(
        page.getByLabel('Email address', { exact: true }),
    ).toBeEnabled();
});

test('OTP expiry submits to the logout endpoint and returns to registration', async ({
    page,
}) => {
    await page.clock.install();
    await page.goto('/verify');
    await expect(page.locator('[data-test="verify-otp-button"]')).toBeEnabled();
    const expiredRequest = page.waitForRequest(
        (request) =>
            request.url().endsWith('/verify/otp/expired') &&
            request.method() === 'POST',
    );
    await page.clock.fastForward(61000);
    await expiredRequest;
    await expect(page).toHaveURL('/register');
});

test('farm New link opens the batch form and preserves Inertia history', async ({
    page,
    context,
}) => {
    await context.addCookies([
        { name: 'test_role', value: 'farm', url: 'http://127.0.0.1:4179' },
    ]);
    await page.goto('/farm/batches?create=1');
    await expect(page.getByRole('dialog')).toBeVisible();
    await expect(page).toHaveURL('/farm/batches');
    expect(await page.evaluate(() => window.history.state)).not.toEqual({});
});
