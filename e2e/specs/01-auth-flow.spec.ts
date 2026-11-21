import { test, expect } from '@playwright/test';
import { readFixtures } from '../support/db';
import { getApiUrl } from '../support/env';

test.describe('Authentication and Identity Lifecycle', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => localStorage.clear());
    await page.reload();
  });

  test('Login with wrong password shows API error message and dialog stays open', async ({ page, request }) => {
    const fixtures = readFixtures();
    const apiUrl = getApiUrl();
    const loginRes = await request.post(`${apiUrl}/auth/login`, {
      data: {
        email: fixtures.user.email,
        password: 'WrongPassword123'
      }
    });
    const errorJson = await loginRes.json();
    const expectedErrorMessage = errorJson.error.message;

    await page.getByRole('button', { name: 'Đăng nhập' }).first().click();

    const loginTitle = page.getByRole('heading', { name: 'Đăng nhập tài khoản' });
    await expect(loginTitle).toBeVisible();

    await page.getByPlaceholder('name@example.com').fill(fixtures.user.email);
    await page.getByPlaceholder('Nhập mật khẩu').fill('WrongPassword123');
    await page.getByRole('button', { name: 'Đăng nhập ngay' }).click();

    await expect(loginTitle).toBeVisible();
    const errorDialogElement = page.locator('div.text-xs.text-\\[\\#ea2b2b\\]');
    await expect(errorDialogElement).toBeVisible();
    await expect(errorDialogElement).toHaveText(expectedErrorMessage);
  });

  test('Login with valid credentials loads authenticated shell and displays target band, then logs out', async ({ page }) => {
    const fixtures = readFixtures();
    await page.getByRole('button', { name: 'Đăng nhập' }).first().click();

    const loginTitle = page.getByRole('heading', { name: 'Đăng nhập tài khoản' });
    await expect(loginTitle).toBeVisible();

    await page.getByPlaceholder('name@example.com').fill(fixtures.user.email);
    await page.getByPlaceholder('Nhập mật khẩu').fill(fixtures.user.password);
    await page.getByRole('button', { name: 'Đăng nhập ngay' }).click();

    await expect(loginTitle).not.toBeVisible();
    await expect(page.locator('header')).toContainText('C1');

    const logoutButton = page.getByTitle('Đăng xuất');
    await expect(logoutButton).toBeVisible();
    await logoutButton.click();

    await expect(page.getByRole('button', { name: 'Đăng nhập' }).first()).toBeVisible();
  });
});
