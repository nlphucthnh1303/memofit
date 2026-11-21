import { test, expect } from '@playwright/test';
import { Client } from 'pg';
import { readFixtures } from '../support/db';
import { getDatabaseUrl } from '../support/env';

test.describe('Curriculum Learning Loop', () => {
  test.beforeEach(async ({ page }) => {
    const fixtures = readFixtures();
    const client = new Client({ connectionString: getDatabaseUrl() });
    await client.connect();
    try {
      await client.query('DELETE FROM user_path_progress WHERE user_id = $1 AND stage_id = $2', [
        fixtures.user.id,
        fixtures.stageId
      ]);
    } finally {
      await client.end();
    }

    await page.goto('/');
    await page.evaluate(() => localStorage.clear());
    await page.reload();
  });

  test('Learner completes C1 stage with 2 of 3 correct answers and records 67 score', async ({ page }) => {
    const fixtures = readFixtures();

    await page.getByRole('button', { name: 'Đăng nhập' }).first().click();
    const loginTitle = page.getByRole('heading', { name: 'Đăng nhập tài khoản' });
    await expect(loginTitle).toBeVisible();
    await page.getByPlaceholder('name@example.com').fill(fixtures.user.email);
    await page.getByPlaceholder('Nhập mật khẩu').fill(fixtures.user.password);
    await page.getByRole('button', { name: 'Đăng nhập ngay' }).click();

    await expect(loginTitle).not.toBeVisible();
    await expect(page.locator('header')).toContainText('C1');

    await page.getByRole('button', { name: /Band C1/i }).click();
    await expect(page.getByText(fixtures.pathTitle)).toBeVisible();

    const stageButton = page.locator('div.flex.flex-col.items-center.relative').filter({ hasText: fixtures.stageTitle }).locator('button');
    await stageButton.click();

    const lessonModal = page.locator('div.fixed.inset-0.z-50.bg-white');
    await expect(lessonModal).toBeVisible();
    await expect(lessonModal.getByText('Bước 1/3')).toBeVisible();

    for (let i = 0; i < fixtures.vocabularies.length; i++) {
      await lessonModal.locator('div.cursor-pointer').click();
      const nextCardButton = lessonModal.getByRole('button', { name: /Từ tiếp theo|Đã thuộc từ này/ });
      await nextCardButton.click();
    }

    await expect(lessonModal.getByText('Bước 2/3')).toBeVisible();
    await expect(lessonModal.getByText(fixtures.passageTitle)).toBeVisible();

    const startStep3Button = lessonModal.getByRole('button', { name: 'Luyện tập kiểm tra (Bước 3)' });
    await startStep3Button.click();

    await expect(lessonModal.getByText('Bước 3/3')).toBeVisible();

    const q1 = fixtures.questions[0];
    await expect(lessonModal.getByText(q1.text)).toBeVisible();
    await lessonModal.getByRole('button', { name: q1.correctAnswer, exact: true }).click();
    await lessonModal.getByRole('button', { name: 'Kiểm tra đáp án' }).click();

    const q2 = fixtures.questions[1];
    await expect(lessonModal.getByText(q2.text)).toBeVisible();
    const wrongAnswer = q2.wrongAnswers[0];
    await lessonModal.getByRole('button', { name: wrongAnswer, exact: true }).click();
    await lessonModal.getByRole('button', { name: 'Kiểm tra đáp án' }).click();

    const tutorDrawer = page.locator('div.relative.w-full.max-w-xl.bg-white.rounded-t-3xl');
    await expect(tutorDrawer).toBeVisible();
    await tutorDrawer.getByRole('button', { name: 'Đã hiểu, tiếp tục bài học' }).click();
    await expect(tutorDrawer).not.toBeVisible();

    await lessonModal.getByRole('button', { name: q2.correctAnswer, exact: true }).click();
    await lessonModal.getByRole('button', { name: 'Kiểm tra đáp án' }).click();

    const q3 = fixtures.questions[2];
    await expect(lessonModal.getByText(q3.text)).toBeVisible();
    await lessonModal.getByRole('button', { name: q3.correctAnswer, exact: true }).click();
    await lessonModal.getByRole('button', { name: 'Kiểm tra đáp án' }).click();

    await expect(page.getByText('XUẤT SẮC HOÀN THÀNH!')).toBeVisible();
    await expect(page.getByText('67%')).toBeVisible();

    await page.getByRole('button', { name: 'Tiếp tục lộ trình' }).click();
    await expect(lessonModal).not.toBeVisible();

    const client = new Client({ connectionString: getDatabaseUrl() });
    await client.connect();

    try {
      const progressRes = await client.query(
        'SELECT score, is_completed FROM user_path_progress WHERE user_id = $1 AND stage_id = $2',
        [fixtures.user.id, fixtures.stageId]
      );
      expect(progressRes.rows.length).toBe(1);
      expect(progressRes.rows[0].score).toBe(67);
      expect(progressRes.rows[0].is_completed).toBe(true);

      const now = new Date();
      const expectedStudyDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
      const streakRes = await client.query(
        'SELECT study_date::text as study_date, words_learned FROM user_streak_history WHERE user_id = $1',
        [fixtures.user.id]
      );
      expect(streakRes.rows.length).toBe(1);
      expect(streakRes.rows[0].study_date).toBe(expectedStudyDate);
    } finally {
      await client.end();
    }
  });
});
