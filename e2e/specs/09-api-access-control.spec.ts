import { test, expect } from '@playwright/test';
import { readFixtures } from '../support/db';
import { ADMIN_CREDENTIALS, apiUrl, bearer, createLearner, loginForToken, withDb } from '../support/api';

test.describe('API Contracts: authentication, roles and error envelope', () => {
  test('Protected endpoint without token returns 401 UNAUTHORIZED', async ({ request }) => {
    const response = await request.get(apiUrl('/users/me'));
    expect(response.status()).toBe(401);
    const body = await response.json();
    expect(body.success).toBe(false);
    expect(body.error.code).toBe('UNAUTHORIZED');
  });

  test('Protected endpoint with forged token returns 401 INVALID_TOKEN', async ({ request }) => {
    const response = await request.get(apiUrl('/users/me'), { headers: bearer('not.a.jwt') });
    expect(response.status()).toBe(401);
    expect((await response.json()).error.code).toBe('INVALID_TOKEN');
  });

  test('Learner is forbidden from every staff-only endpoint', async ({ request }) => {
    const fixtures = readFixtures();
    const token = await loginForToken(request, fixtures.user.email, fixtures.user.password);
    const staffOnly = [
      request.get(apiUrl('/users'), { headers: bearer(token) }),
      request.get(apiUrl('/quiz-sessions'), { headers: bearer(token) }),
      request.get(apiUrl('/quiz-results'), { headers: bearer(token) }),
      request.get(apiUrl('/questions'), { headers: bearer(token) }),
      request.get(apiUrl('/analytics/executive'), { headers: bearer(token) }),
      request.get(apiUrl('/subscriptions/admin/orders'), { headers: bearer(token) }),
      request.post(apiUrl('/collections'), { headers: bearer(token), data: { title: `${fixtures.runId} forbidden` } })
    ];
    const responses = await Promise.all(staffOnly);
    for (const response of responses) {
      expect(response.status(), response.url()).toBe(403);
      expect((await response.json()).error.code).toBe('FORBIDDEN');
    }
  });

  test('Unknown route returns 404 NOT_FOUND envelope', async ({ request }) => {
    const response = await request.get(apiUrl('/does-not-exist'));
    expect(response.status()).toBe(404);
    expect((await response.json()).error.code).toBe('NOT_FOUND');
  });

  test('Malformed JSON body returns 400 VALIDATION_ERROR instead of 500', async ({ request }) => {
    const response = await request.post(apiUrl('/auth/login'), {
      headers: { 'Content-Type': 'application/json' },
      data: '{"email":'
    });
    expect(response.status()).toBe(400);
    expect((await response.json()).error.code).toBe('VALIDATION_ERROR');
  });

  test('Login with wrong password is rejected with 401', async ({ request }) => {
    const fixtures = readFixtures();
    const response = await request.post(apiUrl('/auth/login'), {
      data: { email: fixtures.user.email, password: 'wrong-password' }
    });
    expect(response.status()).toBe(401);
    expect((await response.json()).success).toBe(false);
  });

  test('Invalid pagination parameters are rejected with 400', async ({ request }) => {
    const token = await loginForToken(request, ADMIN_CREDENTIALS.email, ADMIN_CREDENTIALS.password);
    for (const query of ['page=0', 'page=abc', 'limit=101', 'limit=0', 'page=1.5']) {
      const response = await request.get(apiUrl(`/users?${query}`), { headers: bearer(token) });
      expect(response.status(), query).toBe(400);
    }
  });

  test('SRS review rejects rating outside 0..5', async ({ request }) => {
    const fixtures = readFixtures();
    const token = await loginForToken(request, fixtures.user.email, fixtures.user.password);
    const response = await request.post(apiUrl('/user-vocabulary-progress/review'), {
      headers: bearer(token),
      data: { vocabulary_id: fixtures.vocabularyIds[0], rating: 6 }
    });
    expect(response.status()).toBe(400);
    expect((await response.json()).error.code).toBe('VALIDATION_ERROR');
  });
});

test.describe('API Ownership: learners cannot touch other learners data', () => {
  let ownerToken: string;
  let intruderToken: string;
  let intruderId: number;
  let ownerId: number;
  let ownerProgressId: number;
  let ownerSessionId: number;
  let ownerResultId: number;

  test.beforeAll(async ({ request }) => {
    const fixtures = readFixtures();
    ownerId = fixtures.user.id;
    ownerProgressId = fixtures.progressIds[0];
    const intruder = await createLearner(fixtures.runId, 'intruder');
    intruderId = intruder.id;
    ownerToken = await loginForToken(request, fixtures.user.email, fixtures.user.password);
    intruderToken = await loginForToken(request, intruder.email, intruder.password);

    const sessionResponse = await request.post(apiUrl('/quiz-sessions'), {
      headers: bearer(ownerToken),
      data: { mode: 'normal' }
    });
    expect(sessionResponse.status()).toBe(201);
    ownerSessionId = (await sessionResponse.json()).data.id;

    const resultResponse = await request.post(apiUrl('/quiz-results'), {
      headers: bearer(ownerToken),
      data: { session_id: ownerSessionId, user_answer: 'collaborate', is_correct: true, response_time_ms: 1200 }
    });
    expect(resultResponse.status()).toBe(201);
    ownerResultId = (await resultResponse.json()).data.id;
  });

  test('Owner can read own vocabulary progress, session and result', async ({ request }) => {
    const progress = await request.get(apiUrl(`/user-vocabulary-progress/${ownerProgressId}`), { headers: bearer(ownerToken) });
    expect(progress.status()).toBe(200);
    const session = await request.get(apiUrl(`/quiz-sessions/${ownerSessionId}`), { headers: bearer(ownerToken) });
    expect(session.status()).toBe(200);
    expect((await session.json()).data.user_id).toBe(ownerId);
    const result = await request.get(apiUrl(`/quiz-results/${ownerResultId}`), { headers: bearer(ownerToken) });
    expect(result.status()).toBe(200);
  });

  test('Intruder cannot read another learner vocabulary progress', async ({ request }) => {
    const response = await request.get(apiUrl(`/user-vocabulary-progress/${ownerProgressId}`), { headers: bearer(intruderToken) });
    expect(response.status()).toBe(404);
  });

  test('Intruder cannot modify another learner vocabulary progress', async ({ request }) => {
    const response = await request.put(apiUrl(`/user-vocabulary-progress/${ownerProgressId}`), {
      headers: bearer(intruderToken),
      data: { repetitions: 99, status: 'mastered' }
    });
    expect(response.status()).toBe(404);
    const row = await withDb(async (client) =>
      (await client.query('SELECT repetitions, status FROM user_vocabulary_progress WHERE id = $1', [ownerProgressId])).rows[0]
    );
    expect(row.repetitions).not.toBe(99);
    expect(row.status).not.toBe('mastered');
  });

  test('Intruder cannot delete another learner vocabulary progress', async ({ request }) => {
    const response = await request.delete(apiUrl(`/user-vocabulary-progress/${ownerProgressId}`), { headers: bearer(intruderToken) });
    expect(response.status()).toBe(404);
    const row = await withDb(async (client) =>
      (await client.query('SELECT is_delete FROM user_vocabulary_progress WHERE id = $1', [ownerProgressId])).rows[0]
    );
    expect(row.is_delete).toBe('0');
  });

  test('Creating vocabulary progress ignores a foreign user_id', async ({ request }) => {
    const fixtures = readFixtures();
    const response = await request.post(apiUrl('/user-vocabulary-progress'), {
      headers: bearer(intruderToken),
      data: { user_id: ownerId, vocabulary_id: fixtures.vocabularyIds[4] }
    });
    expect(response.status()).toBe(201);
    expect((await response.json()).data.user_id).toBe(intruderId);
  });

  test('Creating a quiz session ignores a foreign user_id', async ({ request }) => {
    const response = await request.post(apiUrl('/quiz-sessions'), {
      headers: bearer(intruderToken),
      data: { user_id: ownerId, mode: 'normal' }
    });
    expect(response.status()).toBe(201);
    expect((await response.json()).data.user_id).toBe(intruderId);
  });

  test('Intruder cannot read or close another learner quiz session', async ({ request }) => {
    const read = await request.get(apiUrl(`/quiz-sessions/${ownerSessionId}`), { headers: bearer(intruderToken) });
    expect(read.status()).toBe(404);
    const close = await request.put(apiUrl(`/quiz-sessions/time-end/${ownerSessionId}`), {
      headers: bearer(intruderToken),
      data: {}
    });
    expect(close.status()).toBe(404);
    const row = await withDb(async (client) =>
      (await client.query('SELECT ended_at FROM quiz_sessions WHERE id = $1', [ownerSessionId])).rows[0]
    );
    expect(row.ended_at).toBeNull();
  });

  test('Intruder cannot post results into another learner quiz session', async ({ request }) => {
    const response = await request.post(apiUrl('/quiz-results'), {
      headers: bearer(intruderToken),
      data: { session_id: ownerSessionId, user_answer: 'x', is_correct: false, response_time_ms: 500 }
    });
    expect(response.status()).toBe(404);
  });

  test('Intruder cannot read another learner quiz result', async ({ request }) => {
    const response = await request.get(apiUrl(`/quiz-results/${ownerResultId}`), { headers: bearer(intruderToken) });
    expect(response.status()).toBe(404);
  });

  test('Admin can still read any learner session and result', async ({ request }) => {
    const adminToken = await loginForToken(request, ADMIN_CREDENTIALS.email, ADMIN_CREDENTIALS.password);
    const session = await request.get(apiUrl(`/quiz-sessions/${ownerSessionId}`), { headers: bearer(adminToken) });
    expect(session.status()).toBe(200);
    const result = await request.get(apiUrl(`/quiz-results/${ownerResultId}`), { headers: bearer(adminToken) });
    expect(result.status()).toBe(200);
  });
});

test.describe('API Exam integrity: learners never receive answers', () => {
  test('Exam detail for a learner hides correct answers, wrong answers, explanations and linked vocabulary', async ({ request }) => {
    const fixtures = readFixtures();
    const token = await loginForToken(request, fixtures.user.email, fixtures.user.password);
    const linkedQuestion = fixtures.questions[0];
    const examId = await withDb(async (client) => {
      const exam = await client.query(
        "INSERT INTO exams (title, description, time_limit_minutes, total_questions, is_delete) VALUES ($1, 'fixture', 10, 1, '0') RETURNING id",
        [`${fixtures.runId} Exam`]
      );
      await client.query(
        "INSERT INTO exam_questions (exam_id, question_id, order_index, is_delete) VALUES ($1, $2, 1, '0')",
        [exam.rows[0].id, linkedQuestion.id]
      );
      return exam.rows[0].id as number;
    });

    try {
      const response = await request.get(apiUrl(`/exams/${examId}`), { headers: bearer(token) });
      expect(response.status()).toBe(200);
      const exam = (await response.json()).data;
      expect(exam.exam_questions).toHaveLength(1);
      const question = exam.exam_questions[0].questions;
      expect(question.question_text).toBe(linkedQuestion.text);
      expect(question).not.toHaveProperty('correct_answer');
      expect(question).not.toHaveProperty('wrong_answers');
      expect(question).not.toHaveProperty('explanation');
      expect(question).not.toHaveProperty('vocabularies');
    } finally {
      await withDb(async (client) => {
        await client.query('DELETE FROM quiz_results WHERE session_id IN (SELECT id FROM quiz_sessions WHERE exam_id = $1)', [examId]);
        await client.query('DELETE FROM quiz_sessions WHERE exam_id = $1', [examId]);
        await client.query('DELETE FROM exam_questions WHERE exam_id = $1', [examId]);
        await client.query('DELETE FROM exams WHERE id = $1', [examId]);
      });
    }
  });
});
