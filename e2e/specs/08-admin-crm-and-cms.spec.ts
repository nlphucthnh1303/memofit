import { test, expect } from '@playwright/test';
import { Client } from 'pg';
import { getAdminUrl, getDatabaseUrl } from '../support/env';

test.describe('Admin CMS, CRM & PayOS Reconciliation Flow', () => {
  test('Admin logs in and views overview with learner count matching analytics database count', async ({ page }) => {
    const client = new Client({ connectionString: getDatabaseUrl() });
    await client.connect();

    try {
      const countRes = await client.query(
        "SELECT count(*) FROM users WHERE is_delete = '0' AND role IN ('USER', 'PRO_USER')"
      );
      const expectedCount = countRes.rows[0].count;

      const adminUrl = getAdminUrl();
      await page.goto(`${adminUrl}/login`);
      await page.evaluate(() => {
        localStorage.clear();
        sessionStorage.clear();
      });
      await page.reload();

      await page.locator('#email').fill('admin@memofit.vn');
      await page.locator('#password').fill('Admin@123456');
      await page.getByRole('button', { name: 'Đăng nhập vào hệ thống' }).click();

      await page.waitForURL((url) => url.pathname.startsWith('/dashboard'));
      await expect(page.locator('h1')).toContainText('Tổng Quan Báo Cáo Điều Hành');

      const learnerCard = page.locator('div.bg-white').filter({ hasText: 'Tổng Học Viên' });
      await expect(learnerCard.locator('h3')).toHaveText(String(expectedCount));
    } finally {
      await client.end();
    }
  });

  test('Admin navigates to exam 1 detail and verifies question count matches database', async ({ page }) => {
    const client = new Client({ connectionString: getDatabaseUrl() });
    await client.connect();

    try {
      const countRes = await client.query(
        `SELECT count(*) FROM exam_questions eq
         JOIN questions q ON q.id = eq.question_id
         WHERE eq.exam_id = 1 AND eq.is_delete = '0' AND q.is_delete = '0'`
      );
      const expectedQuestionCount = parseInt(countRes.rows[0].count, 10);

      const adminUrl = getAdminUrl();
      await page.goto(`${adminUrl}/login`);
      await page.evaluate(() => {
        localStorage.clear();
        sessionStorage.clear();
      });
      await page.reload();

      await page.locator('#email').fill('admin@memofit.vn');
      await page.locator('#password').fill('Admin@123456');
      await page.getByRole('button', { name: 'Đăng nhập vào hệ thống' }).click();

      await page.waitForURL((url) => url.pathname.startsWith('/dashboard'));

      const examMenuLink = page.getByRole('link', { name: /Quản Lý Đề Thi/ });
      await examMenuLink.click();
      await page.waitForURL((url) => url.pathname === '/dashboard/exams/list');

      await page.waitForSelector('table tbody tr');
      const examDetailLink = page.locator('a[href*="/dashboard/exams/1"]').first();
      await examDetailLink.click();
      await page.waitForURL((url) => url.pathname === '/dashboard/exams/1');

      await page.waitForSelector('table tbody tr');
      const questionRows = page.locator('table tbody tr');
      await expect(questionRows).toHaveCount(expectedQuestionCount);

      const headerTitle = page.locator('h3').filter({ hasText: /Danh Sách Câu Hỏi Trong Đề Thi/ });
      await expect(headerTitle).toContainText(`(${expectedQuestionCount} câu)`);
    } finally {
      await client.end();
    }
  });

  test('Learner account is prevented from accessing admin portal and stores no credentials', async ({ page }) => {
    const adminUrl = getAdminUrl();
    await page.goto(`${adminUrl}/login`);
    await page.evaluate(() => {
      localStorage.clear();
      sessionStorage.clear();
    });
    await page.reload();

    await page.locator('#email').fill('learner@memofit.vn');
    await page.locator('#password').fill('Learner@123456');
    await page.getByRole('button', { name: 'Đăng nhập vào hệ thống' }).click();

    await expect(page).toHaveURL(`${adminUrl}/login`);

    const storageData = await page.evaluate(() => ({
      localToken: localStorage.getItem('access_token'),
      localUser: localStorage.getItem('user_login'),
      sessionToken: sessionStorage.getItem('access_token'),
      sessionUser: sessionStorage.getItem('user_login')
    }));

    expect(storageData.localToken).toBeNull();
    expect(storageData.localUser).toBeNull();
    expect(storageData.sessionToken).toBeNull();
    expect(storageData.sessionUser).toBeNull();
  });
});
