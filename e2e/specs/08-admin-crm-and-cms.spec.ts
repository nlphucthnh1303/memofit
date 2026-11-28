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

      const learnerCard = page.locator('div.mf-stat').filter({ hasText: 'Tổng Học Viên' });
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

  test('Admin accesses TOEIC 4-Skills Studio, Reference Templates, and Layer 1-2 AI Question Generator', async ({ page }) => {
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

    await page.getByRole('link', { name: /TOEIC 4 Kỹ Năng/ }).click();
    await page.waitForURL((url) => url.pathname === '/dashboard/toeic-studio');
    await expect(page.locator('h1')).toContainText('Quản Trị TOEIC 4 Kỹ Năng & Nền Tảng');
    await expect(page.getByText('Unit 1 · Giao tiếp & Vận hành Công sở').first()).toBeVisible();
    await expect(page.getByText('Lesson 1.1 · Cuộc họp & Thông báo Nội bộ').first()).toBeVisible();
    await expect(page.getByText('agenda', { exact: true }).first()).toBeVisible();

    await page.getByRole('tab', { name: /Template Chuẩn Lớp 1/ }).click();
    await expect(page.getByRole('heading', { name: 'Tạo Template chuẩn Lớp 1' })).toBeVisible();

    await page.getByRole('tab', { name: /Speaking Prompts/ }).click();
    await expect(page.getByText(/Airport Boarding Notice/)).toBeVisible();

    await page.getByRole('tab', { name: /Writing Prompts/ }).click();
    await expect(page.getByText(/Mô tả cuộc họp văn phòng/)).toBeVisible();

    await page.getByRole('link', { name: /AI Question Gen/ }).click();
    await page.waitForURL((url) => url.pathname === '/dashboard/ai-studio/question-generator');
    await expect(page.getByText('Sinh đồng dạng từ Template Chuẩn')).toBeVisible();

    await page.getByRole('link', { name: /Ngân Hàng Câu Hỏi/ }).click();
    await page.waitForURL((url) => url.pathname === '/dashboard/question-bank');
    await expect(page.getByRole('tab', { name: 'Template Chuẩn' })).toBeVisible();
  });
});
