import { test, expect } from '@playwright/test';
import { Client } from 'pg';
import { readFixtures } from '../support/db';
import { getDatabaseUrl } from '../support/env';

test.describe('Spaced Repetition Review Flow', () => {
  test.beforeEach(async ({ page }) => {
    const fixtures = readFixtures();
    const client = new Client({ connectionString: getDatabaseUrl() });
    await client.connect();
    try {
      await client.query(
        `UPDATE user_vocabulary_progress
         SET repetitions = 1, interval_days = 1, ease_factor = 2.5, status = 'learning', next_review_date = (NOW() AT TIME ZONE 'UTC') - interval '1 hour'
         WHERE user_id = $1`,
        [fixtures.user.id]
      );
    } finally {
      await client.end();
    }
    await page.goto('/');
    await page.evaluate(() => localStorage.clear());
    await page.reload();
  });

  test('Learner flips card and records Good rating updating SM-2 repetitions and interval', async ({ page }) => {
    const fixtures = readFixtures();

    await page.getByRole('button', { name: 'Đăng nhập' }).first().click();
    const loginTitle = page.getByRole('heading', { name: 'Đăng nhập tài khoản' });
    await expect(loginTitle).toBeVisible();
    await page.getByPlaceholder('name@example.com').fill(fixtures.user.email);
    await page.getByPlaceholder('Nhập mật khẩu').fill(fixtures.user.password);
    await page.getByRole('button', { name: 'Đăng nhập ngay' }).click();

    await expect(loginTitle).not.toBeVisible();

    await page.getByRole('button', { name: 'Ôn tập SM-2' }).click();

    await expect(page.getByText('THẺ ĐẾN HẠN HÔM NAY')).toBeVisible();
    const startReviewButton = page.getByRole('button', { name: /Bắt đầu phiên ôn tập/ });
    await expect(startReviewButton).toBeVisible();
    await startReviewButton.click();

    await expect(page.getByText('Chạm để lật đáp án')).toBeVisible();
    const flashcard = page.locator('div[class*="[perspective:1000px]"]');
    await expect(flashcard).toBeVisible();

    const cardWord = (await flashcard.locator('h2').textContent())?.trim();
    const targetVocab = fixtures.vocabularies.find((v) => v.word === cardWord);
    expect(targetVocab).toBeDefined();
    const targetVocabId = targetVocab!.id;

    await flashcard.click();
    await expect(page.getByText('Ý NGHĨA TIẾNG VIỆT')).toBeVisible();

    const goodRatingButton = page.getByRole('button', { name: 'Tốt' });
    await expect(goodRatingButton).toBeVisible();

    const buttonText = await goodRatingButton.innerText();
    const match = buttonText.match(/Tốt\s*(\d+)\s*ngày/);
    expect(match).not.toBeNull();
    const buttonIntervalDays = parseInt(match![1], 10);

    const reviewResponsePromise = page.waitForResponse(
      (response) => response.url().includes('/user-vocabulary-progress/review') && response.request().method() === 'POST'
    );
    await goodRatingButton.click();
    const reviewResponse = await reviewResponsePromise;
    expect(reviewResponse.status()).toBe(200);

    const client = new Client({ connectionString: getDatabaseUrl() });
    await client.connect();

    try {
      const res = await client.query(
        'SELECT vocabulary_id, repetitions, interval_days, ease_factor, next_review_date FROM user_vocabulary_progress WHERE user_id = $1 AND vocabulary_id = $2',
        [fixtures.user.id, targetVocabId]
      );
      expect(res.rows.length).toBe(1);
      const row = res.rows[0];
      expect(row.repetitions).toBe(2);
      expect(row.interval_days).toBe(6);
      expect(buttonIntervalDays).toBe(row.interval_days);
      expect(Number(row.ease_factor)).toBe(2.36);

      const reviewDate = new Date(row.next_review_date);
      const expectedDate = new Date();
      expectedDate.setDate(expectedDate.getDate() + 6);
      const diffDays = Math.abs((reviewDate.getTime() - expectedDate.getTime()) / (1000 * 60 * 60 * 24));
      expect(diffDays).toBeLessThanOrEqual(1);

      const otherRes = await client.query(
        'SELECT vocabulary_id, repetitions, interval_days, ease_factor FROM user_vocabulary_progress WHERE user_id = $1 AND vocabulary_id != $2',
        [fixtures.user.id, targetVocabId]
      );
      expect(otherRes.rows.length).toBe(2);
      for (const otherRow of otherRes.rows) {
        expect(otherRow.repetitions).toBe(1);
        expect(otherRow.interval_days).toBe(1);
        expect(Number(otherRow.ease_factor)).toBe(2.5);
      }
    } finally {
      await client.end();
    }
  });
});
