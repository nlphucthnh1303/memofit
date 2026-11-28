import { test, expect } from '@playwright/test';
import { Client } from 'pg';
import { readFixtures } from '../support/db';
import { apiUrl, bearer, createLearner, loginForToken, withDb } from '../support/api';
import { getDatabaseUrl } from '../support/env';

test.describe('TOEIC 4-Skills Foundation (Unit -> Lesson -> Vocab), Listening Dictation, Reading & Adaptive Error Loop', () => {
  const createdUserIds: number[] = [];

  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => localStorage.clear());
    await page.reload();
  });

  test.afterEach(async () => {
    if (createdUserIds.length === 0) return;
    const ids = createdUserIds.splice(0, createdUserIds.length);
    await withDb(async (client) => {
      await client.query('DELETE FROM user_error_logs WHERE user_id = ANY($1::int[])', [ids]);
      await client.query('DELETE FROM speaking_submissions WHERE user_id = ANY($1::int[])', [ids]);
      await client.query('DELETE FROM user_vocabulary_progress WHERE user_id = ANY($1::int[])', [ids]);
      await client.query('DELETE FROM users WHERE id = ANY($1::int[])', [ids]);
    });
  });

  test('Learner drills down Unit -> Lesson -> Detailed Vocabulary list (word, pos, meaning, image), hits PRO paywall, logs Dictation error', async ({ page, request }) => {
    const fixtures = readFixtures();
    const freshLearner = await createLearner(fixtures.runId, 'toeicfree');
    createdUserIds.push(freshLearner.id);

    await page.getByRole('button', { name: 'Đăng nhập' }).first().click();
    const loginTitle = page.getByRole('heading', { name: 'Đăng nhập tài khoản' });
    await expect(loginTitle).toBeVisible();
    await page.getByPlaceholder('name@example.com').fill(freshLearner.email);
    await page.getByPlaceholder('Nhập mật khẩu').fill(freshLearner.password);
    await page.getByRole('button', { name: 'Đăng nhập ngay' }).click();

    await expect(loginTitle).not.toBeVisible();
    await expect(page.getByRole('heading', { name: 'Nền tảng Từ vựng & Ngữ pháp TOEIC' })).toBeVisible();

    await expect(page.getByTestId('unit-card-1')).toBeVisible();
    await expect(page.getByTestId('unit-lesson-list')).toBeVisible();
    await expect(page.getByTestId('vocab-detail-card')).toHaveCount(0);

    await page.getByTestId('lesson-card-1').getByRole('button', { name: /Mở danh sách từ vựng/ }).click();
    await expect(page.getByTestId('lesson-vocabulary-detail')).toBeVisible();

    const vocabCards = page.getByTestId('vocab-detail-card');
    await expect(vocabCards).toHaveCount(5);
    const agendaCard = vocabCards.filter({ hasText: 'agenda' });
    await expect(agendaCard).toContainText('agenda');
    await expect(agendaCard).toContainText('noun');
    await expect(agendaCard).toContainText('chương trình nghị sự');
    const vocabImg = agendaCard.locator('img');
    await expect(vocabImg).toBeVisible();

    await page.getByRole('tab', { name: /Ngữ pháp/ }).click();
    await expect(page.getByText(/Word Families/)).toBeVisible();

    await page.getByRole('tab', { name: /Vận dụng/ }).click();
    const submitPracticePromise = page.waitForResponse(
      (res) => res.url().includes('/toeic/practice/') && res.url().includes('/submit') && res.request().method() === 'POST'
    );
    await page.getByRole('button', { name: 'efficient -> efficiently' }).click();
    const submitPracticeRes = await submitPracticePromise;
    expect(submitPracticeRes.status()).toBe(200);
    await expect(page.getByTestId('foundation-view').getByText('Chính xác!')).toBeVisible();

    await page.getByTestId('unit-card-4').click();
    await expect(page.getByText(/Unit 4 · Hợp đồng, Đàm phán & Pháp lý thuộc gói PRO/)).toBeVisible();

    await page.getByRole('button', { name: /Listening \(P1–4\)/ }).click();
    await expect(page.getByRole('heading', { name: /Luyện Nghe TOEIC/ })).toBeVisible();
    await page.getByRole('tab', { name: 'Part 3 · Hội thoại & Dictation' }).click();

    const dictationInput = page.getByPlaceholder('Nghe audio và gõ lại chính xác toàn bộ câu tiếng Anh...');
    await expect(dictationInput).toBeVisible();
    await dictationInput.fill('We need to finalize the contract.');

    const dictationSubmitPromise = page.waitForResponse(
      (res) => res.url().includes('/toeic/practice/') && res.url().includes('/submit') && res.request().method() === 'POST'
    );
    await page.getByRole('button', { name: 'Chấm chính tả (Levenshtein)' }).click();
    const dictationRes = await dictationSubmitPromise;
    expect(dictationRes.status()).toBe(200);
    const dictationJson = await dictationRes.json();
    expect(dictationJson.data.dictationDetails.accuracyPercent).toBeGreaterThan(20);
    expect(dictationJson.data.dictationDetails.accuracyPercent).toBeLessThan(85);
    await expect(page.getByText(/Độ chính xác:/)).toBeVisible();

    await page.getByRole('button', { name: /Reading \(P5–7\)/ }).click();
    await expect(page.getByRole('heading', { name: /Đọc hiểu TOEIC & Gia sư AI Socratic/ })).toBeVisible();
    await expect(page.getByText(/process client invoices more/)).toBeVisible();
    await page.getByRole('button', { name: 'efficiently', exact: true }).click();
    await expect(page.getByText('Sau động từ "process" cần trạng từ "efficiently"')).toBeVisible();

    await page.getByRole('button', { name: /Mục tiêu & Lỗi sai/ }).click();
    await expect(page.getByRole('heading', { name: /Mục tiêu hôm nay & Luyện lại điểm yếu/ })).toBeVisible();
    await expect(page.getByText(/Nhật ký lỗi sai gần đây \(1\)/)).toBeVisible();

    const client = new Client({ connectionString: getDatabaseUrl() });
    await client.connect();
    try {
      const logRes = await client.query(
        'SELECT skill, error_category, resolved FROM user_error_logs WHERE user_id = $1',
        [freshLearner.id]
      );
      expect(logRes.rows.length).toBeGreaterThanOrEqual(1);
      expect(logRes.rows.some((r) => r.skill === 'LISTENING' && r.error_category === 'DICTATION' && r.resolved === false)).toBe(true);
    } finally {
      await client.end();
    }

    const token = await loginForToken(request, 'prolearner@memofit.vn', 'Learner@123456');
    const proFoundationRes = await request.get(apiUrl('/toeic/foundation'), { headers: bearer(token) });
    expect(proFoundationRes.status()).toBe(200);
    const proFoundationJson = await proFoundationRes.json();
    expect(proFoundationJson.data.accessContext.isPro).toBe(true);
    const unit4 = proFoundationJson.data.units.find((u: any) => u.unit_number === 4);
    expect(unit4).toBeDefined();
    expect(unit4.isLocked).toBe(false);
    expect(unit4.lessons.length).toBeGreaterThan(0);
  });

  test('PRO learner accesses Speaking Part 1-5 and Unit 4 Lessons', async ({ page }) => {
    await page.getByRole('button', { name: 'Đăng nhập' }).first().click();
    await page.getByPlaceholder('name@example.com').fill('prolearner@memofit.vn');
    await page.getByPlaceholder('Nhập mật khẩu').fill('Learner@123456');
    await page.getByRole('button', { name: 'Đăng nhập ngay' }).click();

    await expect(page.locator('header')).toContainText('AI Không giới hạn');
    await page.getByTestId('unit-card-4').click();
    await expect(page.getByText('Mở khóa ngay với gói PRO')).not.toBeVisible();
    await expect(page.getByTestId('unit-lesson-list')).toBeVisible();

    await page.getByRole('button', { name: /Speaking \(P1–5\)/ }).click();
    await expect(page.getByRole('heading', { name: /Luyện Nói TOEIC/ })).toBeVisible();
    await expect(page.getByText(/Read Aloud: Airport Boarding Notice/).first()).toBeVisible();
  });
});
