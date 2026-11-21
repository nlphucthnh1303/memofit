import { test, expect } from '@playwright/test';
import { readFixtures } from '../support/db';
import { getApiUrl } from '../support/env';

test.describe('Learner Profile and Streak Heatmap', () => {
  test('Profile displays current streak matching analytics API and shows active heatmap cell for today', async ({ page, request }) => {
    const fixtures = readFixtures();
    const apiUrl = getApiUrl();

    const loginRes = await request.post(`${apiUrl}/auth/login`, {
      data: {
        email: fixtures.user.email,
        password: fixtures.user.password
      }
    });
    expect(loginRes.ok()).toBeTruthy();
    const loginJson = await loginRes.json();
    const token = loginJson.data.accessToken;

    const recordRes = await request.post(`${apiUrl}/analytics/record`, {
      headers: {
        Authorization: `Bearer ${token}`
      },
      data: {
        wordsLearned: 5,
        studyTimeSeconds: 180
      }
    });
    expect(recordRes.ok()).toBeTruthy();

    const streakRes = await request.get(`${apiUrl}/analytics/streak`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
    expect(streakRes.ok()).toBeTruthy();
    const streakJson = await streakRes.json();
    const expectedStreak = streakJson.data.currentStreak;

    await page.goto('/');
    await page.evaluate(() => localStorage.clear());
    await page.reload();

    await page.getByRole('button', { name: 'Đăng nhập' }).first().click();
    const loginTitle = page.getByRole('heading', { name: 'Đăng nhập tài khoản' });
    await expect(loginTitle).toBeVisible();
    await page.getByPlaceholder('name@example.com').fill(fixtures.user.email);
    await page.getByPlaceholder('Nhập mật khẩu').fill(fixtures.user.password);
    await page.getByRole('button', { name: 'Đăng nhập ngay' }).click();

    await expect(loginTitle).not.toBeVisible();

    await page.getByRole('button', { name: 'Hồ sơ học viên' }).click();

    await expect(page.getByText('Biểu Đồ Nhiệt Chuỗi Ngày Học')).toBeVisible();

    const streakCard = page.locator('div.p-3\\.5').filter({ hasText: 'Chuỗi Hiện Tại' });
    await expect(streakCard).toContainText(String(expectedStreak));

    const activeCalendarCells = page.locator('div.overflow-x-auto div.cursor-pointer:not(.border-transparent)');
    await expect(activeCalendarCells.first()).toBeVisible();

    await activeCalendarCells.first().hover();
    const now = new Date();
    const expectedToday = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    await expect(page.getByText(expectedToday)).toBeVisible();
  });
});
