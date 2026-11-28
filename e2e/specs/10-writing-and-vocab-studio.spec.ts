import { test, expect } from '@playwright/test';
import { readFixtures } from '../support/db';
import { apiUrl, bearer, createLearner, loginForToken, withDb } from '../support/api';

test.describe('Vocabulary Studio and Paragraph Writing Flows', () => {
  const createdUserIds: number[] = [];

  test.afterEach(async () => {
    if (createdUserIds.length === 0) return;
    const ids = createdUserIds.splice(0, createdUserIds.length);
    await withDb(async (client) => {
      await client.query('DELETE FROM user_saved_vocabularies WHERE user_id = ANY($1::int[])', [ids]);
      await client.query('DELETE FROM user_vocabulary_progress WHERE user_id = ANY($1::int[])', [ids]);
      await client.query('DELETE FROM writing_submissions WHERE user_id = ANY($1::int[])', [ids]);
      await client.query('DELETE FROM vocabularies WHERE collection_id IN (SELECT id FROM collections WHERE user_id = ANY($1::int[]))', [ids]);
      await client.query('DELETE FROM collections WHERE user_id = ANY($1::int[])', [ids]);
      await client.query('DELETE FROM users WHERE id = ANY($1::int[])', [ids]);
    });
  });

  test('Writing endpoints enforce auth, BVA validation, ownership isolation, and personal SM-2 save', async ({ request }) => {
    const fixtures = readFixtures();

    const unauthPrompts = await request.get(apiUrl('/writing-prompts'));
    expect(unauthPrompts.status()).toBe(401);

    const unauthSubmissions = await request.get(apiUrl('/writing-submissions'));
    expect(unauthSubmissions.status()).toBe(401);

    const userA = await createLearner(fixtures.runId, 'wa');
    const userB = await createLearner(fixtures.runId, 'wb');
    createdUserIds.push(userA.id, userB.id);

    const tokenA = await loginForToken(request, userA.email, userA.password);
    const tokenB = await loginForToken(request, userB.email, userB.password);

    const promptsRes = await request.get(apiUrl('/writing-prompts?level=B1'), {
      headers: bearer(tokenA)
    });
    expect(promptsRes.status()).toBe(200);
    const promptsJson = await promptsRes.json();
    expect(Array.isArray(promptsJson.data)).toBe(true);
    expect(promptsJson.data.length).toBeGreaterThan(0);

    const targetPrompt = promptsJson.data.find((p: any) => !p.isLocked) || promptsJson.data[0];
    expect(targetPrompt).toBeDefined();
    const lockedPrompt = promptsJson.data.find((p: any) => p.isLocked);
    if (lockedPrompt) {
      const lockedRes = await request.get(apiUrl(`/writing-prompts/${lockedPrompt.id}`), {
        headers: bearer(tokenA)
      });
      expect(lockedRes.status()).toBe(403);
    }
    const promptDetailRes = await request.get(apiUrl(`/writing-prompts/${targetPrompt.id}`), {
      headers: bearer(tokenA)
    });
    expect(promptDetailRes.status()).toBe(200);
    const promptDetailJson = await promptDetailRes.json();
    expect(Array.isArray(promptDetailJson.data.vocabularies)).toBe(true);

    const emptyContentRes = await request.post(apiUrl('/writing-submissions'), {
      headers: bearer(tokenA),
      data: { promptId: targetPrompt.id, content: '   ', mode: 'DRAFT' }
    });
    expect(emptyContentRes.status()).toBe(400);

    const oversizedRes = await request.post(apiUrl('/writing-submissions'), {
      headers: bearer(tokenA),
      data: { promptId: targetPrompt.id, content: 'a'.repeat(5001), mode: 'DRAFT' }
    });
    expect(oversizedRes.status()).toBe(400);

    const missingPromptRes = await request.post(apiUrl('/writing-submissions'), {
      headers: bearer(tokenA),
      data: { promptId: 9999999, content: 'Valid sample paragraph text.', mode: 'DRAFT' }
    });
    expect(missingPromptRes.status()).toBe(404);

    const keywords: string[] = targetPrompt.target_keywords || [];
    const sampleKeywords = keywords.slice(0, 2);
    const draftContent = `Teams need to ${sampleKeywords.join(' and ')} to succeed on complex projects every day.`;

    const createDraftRes = await request.post(apiUrl('/writing-submissions'), {
      headers: bearer(tokenA),
      data: {
        promptId: targetPrompt.id,
        content: draftContent,
        mode: 'DRAFT'
      }
    });
    expect(createDraftRes.status()).toBe(201);
    const draftJson = await createDraftRes.json();
    const submissionId = draftJson.data.id as number;
    expect(draftJson.data.status).toBe('DRAFT');
    expect(draftJson.data.word_count).toBeGreaterThan(5);
    for (const kw of sampleKeywords) {
      expect(draftJson.data.used_keywords).toContain(kw);
    }

    const crossGetRes = await request.get(apiUrl(`/writing-submissions/${submissionId}`), {
      headers: bearer(tokenB)
    });
    expect(crossGetRes.status()).toBe(404);

    const crossDeleteRes = await request.delete(apiUrl(`/writing-submissions/${submissionId}`), {
      headers: bearer(tokenB)
    });
    expect(crossDeleteRes.status()).toBe(404);

    const savePersonalRes = await request.post(apiUrl('/vocabularies/personal-save'), {
      headers: bearer(tokenA),
      data: {
        word: `eloquent${fixtures.runId}`,
        meaning: 'hùng biện, diễn đạt lưu loát',
        pos: 'adjective',
        ipa: '/ˈel.ə.kwənt/',
        exampleSentence: 'She gave an eloquent presentation.'
      }
    });
    expect(savePersonalRes.status()).toBe(201);

    const dueRes = await request.get(apiUrl('/user-vocabulary-progress/due'), {
      headers: bearer(tokenA)
    });
    expect(dueRes.status()).toBe(200);
    const dueJson = await dueRes.json();
    expect(dueJson.data.some((row: any) => row.vocabularies?.word === `eloquent${fixtures.runId}`)).toBe(true);

    const deleteOwnRes = await request.delete(apiUrl(`/writing-submissions/${submissionId}`), {
      headers: bearer(tokenA)
    });
    expect(deleteOwnRes.status()).toBe(200);
  });

  test('Learner transitions from Vocabulary Collections into Paragraph Writing Studio and saves draft', async ({ page }) => {
    const fixtures = readFixtures();

    await page.goto('/');
    await page.evaluate(() => localStorage.clear());
    await page.reload();

    await page.getByRole('button', { name: 'Đăng nhập' }).first().click();
    await page.getByPlaceholder('name@example.com').fill(fixtures.user.email);
    await page.getByPlaceholder('Nhập mật khẩu').fill(fixtures.user.password);
    await page.getByRole('button', { name: 'Đăng nhập ngay' }).click();

    await expect(page.getByRole('heading', { name: 'Nền tảng Từ vựng & Ngữ pháp TOEIC' })).toBeVisible();
    await expect(page.getByTestId('unit-card-1')).toBeVisible();
    await page.getByTestId('lesson-card-1').getByRole('button', { name: /Mở danh sách từ vựng/ }).click();
    await expect(page.getByText('agenda', { exact: true })).toBeVisible();

    await page.getByRole('button', { name: 'Viết với 5 từ chủ đề' }).click();
    await expect(page.getByRole('heading', { name: 'Studio Luyện Viết TOEIC & AI Rubric' })).toBeVisible();

    const editor = page.getByLabel('Nội dung đoạn văn');
    await expect(editor).toBeVisible();
    await editor.fill('Our colleague reviewed the meeting agenda and sent a memorandum after the presentation for feedback.');

    await expect(page.getByText(/đã dùng trong bài/)).toBeVisible();

    const saveDraftResponsePromise = page.waitForResponse(
      (res) => res.url().includes('/writing-submissions') && res.request().method() === 'POST'
    );
    await page.getByRole('button', { name: 'Lưu nháp' }).click();
    const saveDraftResponse = await saveDraftResponsePromise;
    expect(saveDraftResponse.status()).toBe(201);

    await page.getByRole('button', { name: 'Lịch sử bài viết' }).click();
    await expect(page.getByText('Bản nháp').first()).toBeVisible();
    await expect(page.getByText(/Our colleague reviewed the meeting agenda/)).toBeVisible();

    await withDb(async (client) => {
      const rows = await client.query(
        "SELECT id, status, word_count FROM writing_submissions WHERE user_id = $1 AND is_delete = '0'",
        [fixtures.user.id]
      );
      expect(rows.rows.length).toBeGreaterThanOrEqual(1);
      expect(rows.rows[0].status).toBe('DRAFT');
      expect(rows.rows[0].word_count).toBe(15);
    });
  });
});
