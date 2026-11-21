import { test, expect, Page } from '@playwright/test';
import { Client } from 'pg';
import { getDatabaseUrl } from '../support/env';

interface ExamQuestion {
  order_index: number;
  id: number;
  question_text: string;
  options: string[];
  correct_answer: string;
}

interface ExamQuestionsData {
  expectedQuestionCount: number;
  questionMap: Map<string, ExamQuestion>;
}

async function loadExamQuestions(client: Client, examId: number = 1): Promise<ExamQuestionsData> {
  const countRes = await client.query(
    `SELECT count(*) FROM exam_questions eq
     JOIN questions q ON q.id = eq.question_id
     WHERE eq.exam_id = $1 AND eq.is_delete = '0' AND q.is_delete = '0'`,
    [examId]
  );
  const expectedQuestionCount = parseInt(countRes.rows[0].count, 10);

  const questionsRes = await client.query(
    `SELECT eq.order_index, q.id, q.question_text, q.options, q.correct_answer
     FROM exam_questions eq
     JOIN questions q ON q.id = eq.question_id
     WHERE eq.exam_id = $1 AND eq.is_delete = '0' AND q.is_delete = '0'`,
    [examId]
  );
  const questionMap = new Map<string, ExamQuestion>();
  for (const row of questionsRes.rows) {
    questionMap.set(row.question_text.trim(), row);
  }

  return { expectedQuestionCount, questionMap };
}

async function openExamAndAssertNoCorrectAnswer(page: Page, examId: number = 1, expectedQuestionCount: number): Promise<void> {
  await page.getByRole('button', { name: 'Khảo thí TOEIC' }).click();
  await expect(page.getByText('Đánh Giá Xếp Lớp & Thi Thử TOEIC')).toBeVisible();

  const examResponsePromise = page.waitForResponse(
    (res) => res.url().includes(`/exams/${examId}`) && res.request().method() === 'GET'
  );
  await page.getByRole('button', { name: 'Xem thông tin & Vào thi' }).first().click();
  const examResponse = await examResponsePromise;
  expect(examResponse.status()).toBe(200);

  const examBody = await examResponse.text();
  expect(examBody.includes('correct_answer')).toBe(false);

  await page.getByRole('button', { name: 'Bắt đầu tính giờ làm bài' }).click();
  await expect(page.getByText('CÂU HỎI 1')).toBeVisible();

  const questionNavButtons = page.locator('div.flex.gap-1\\.5.overflow-x-auto button');
  await expect(questionNavButtons).toHaveCount(expectedQuestionCount);
  await expect(page.getByText(`Câu 1/${expectedQuestionCount}`)).toBeVisible();
}

async function answerAllQuestions(
  page: Page,
  expectedQuestionCount: number,
  questionMap: Map<string, ExamQuestion>,
  chooseAnswer: (question: ExamQuestion) => string
): Promise<void> {
  for (let i = 0; i < expectedQuestionCount; i++) {
    const questionText = (await page.locator('div.space-y-1\\.5 h2').textContent())?.trim();
    const dbQuestion = questionMap.get(questionText!);
    expect(dbQuestion).toBeDefined();

    const selectedOption = chooseAnswer(dbQuestion!);
    await page.getByRole('button', { name: selectedOption, exact: true }).click();

    if (i < expectedQuestionCount - 1) {
      await page.getByRole('button', { name: 'Câu sau' }).click();
    }
  }
}

async function submitExamAndGetSessionId(page: Page, examId: number = 1): Promise<number> {
  const submitResponsePromise = page.waitForResponse(
    (res) => res.url().includes(`/exams/${examId}/submit`) && res.request().method() === 'POST'
  );
  await page.getByRole('button', { name: 'Nộp bài thi' }).click();
  const submitResponse = await submitResponsePromise;
  expect(submitResponse.status()).toBe(200);

  const submitJson = await submitResponse.json();
  const sessionId = submitJson.data.session_id;
  expect(sessionId).toBeDefined();
  return sessionId;
}

test.describe('UC07 & UC10: TOEIC & CEFR Placement Exam Runner Flow', () => {
  let createdSessionIds: number[] = [];
  let testStartTime: Date;

  test.beforeEach(async ({ page }) => {
    testStartTime = new Date();
    createdSessionIds = [];

    await page.goto('/');
    await page.evaluate(() => localStorage.clear());
    await page.reload();

    await page.getByRole('button', { name: 'Đăng nhập' }).first().click();
    const loginTitle = page.getByRole('heading', { name: 'Đăng nhập tài khoản' });
    await expect(loginTitle).toBeVisible();
    await page.getByPlaceholder('name@example.com').fill('learner@memofit.vn');
    await page.getByPlaceholder('Nhập mật khẩu').fill('Learner@123456');
    await page.getByRole('button', { name: 'Đăng nhập ngay' }).click();
    await expect(loginTitle).not.toBeVisible();
  });

  test.afterEach(async () => {
    const client = new Client({ connectionString: getDatabaseUrl() });
    await client.connect();
    try {
      for (const id of createdSessionIds) {
        await client.query('DELETE FROM quiz_results WHERE session_id = $1', [id]);
        await client.query('DELETE FROM quiz_sessions WHERE id = $1', [id]);
      }
      const isoTime = testStartTime.toISOString();
      await client.query('DELETE FROM quiz_results WHERE session_id IN (SELECT id FROM quiz_sessions WHERE user_id = 2 AND started_at >= $1::timestamp)', [isoTime]);
      await client.query('DELETE FROM quiz_sessions WHERE user_id = 2 AND started_at >= $1::timestamp', [isoTime]);
    } finally {
      await client.end();
    }
  });

  test('Learner takes placement exam with all correct answers and records 100 score', async ({ page }) => {
    const client = new Client({ connectionString: getDatabaseUrl() });
    await client.connect();

    try {
      const { expectedQuestionCount, questionMap } = await loadExamQuestions(client, 1);
      await openExamAndAssertNoCorrectAnswer(page, 1, expectedQuestionCount);
      await answerAllQuestions(page, expectedQuestionCount, questionMap, (question) => question.correct_answer);

      const sessionId = await submitExamAndGetSessionId(page, 1);
      createdSessionIds.push(sessionId);

      const scoreElement = page.locator('div.grid > div').filter({ hasText: 'Độ chính xác' }).locator('span.text-2xl');
      await expect(scoreElement).toHaveText('100%');

      const sessionRes = await client.query(
        'SELECT id, user_id, results_data FROM quiz_sessions WHERE id = $1',
        [sessionId]
      );
      expect(sessionRes.rows.length).toBe(1);
      const sessionRow = sessionRes.rows[0];
      expect(sessionRow.user_id).toBe(2);
      expect(sessionRow.results_data.score_percent).toBe(100);
      expect(sessionRow.results_data.correct_count).toBe(expectedQuestionCount);

      const resultsRes = await client.query(
        'SELECT count(*) FROM quiz_results WHERE session_id = $1 AND is_correct = true',
        [sessionId]
      );
      expect(parseInt(resultsRes.rows[0].count, 10)).toBe(expectedQuestionCount);
    } finally {
      await client.end();
    }
  });

  test('Learner takes placement exam with all wrong answers and records 0 score', async ({ page }) => {
    const client = new Client({ connectionString: getDatabaseUrl() });
    await client.connect();

    try {
      const { expectedQuestionCount, questionMap } = await loadExamQuestions(client, 1);
      await openExamAndAssertNoCorrectAnswer(page, 1, expectedQuestionCount);
      await answerAllQuestions(page, expectedQuestionCount, questionMap, (question) => {
        const wrongOption = question.options.find((opt: string) => opt !== question.correct_answer);
        expect(wrongOption).toBeDefined();
        return wrongOption!;
      });

      const sessionId = await submitExamAndGetSessionId(page, 1);
      createdSessionIds.push(sessionId);

      const scoreElement = page.locator('div.grid > div').filter({ hasText: 'Độ chính xác' }).locator('span.text-2xl');
      await expect(scoreElement).toHaveText('0%');

      const sessionRes = await client.query(
        'SELECT id, user_id, results_data FROM quiz_sessions WHERE id = $1',
        [sessionId]
      );
      expect(sessionRes.rows.length).toBe(1);
      const sessionRow = sessionRes.rows[0];
      expect(sessionRow.user_id).toBe(2);
      expect(sessionRow.results_data.score_percent).toBe(0);
      expect(sessionRow.results_data.correct_count).toBe(0);

      const resultsRes = await client.query(
        'SELECT count(*) FROM quiz_results WHERE session_id = $1 AND is_correct = true',
        [sessionId]
      );
      expect(parseInt(resultsRes.rows[0].count, 10)).toBe(0);
    } finally {
      await client.end();
    }
  });
});
