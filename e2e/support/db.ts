import fs from 'fs';
import path from 'path';
import { Client } from 'pg';
import { hashSync } from 'bcryptjs';
import { getDatabaseUrl } from './env';

export interface FixtureQuestion {
  id: number;
  text: string;
  options: string[];
  correctAnswer: string;
  wrongAnswers: string[];
}

export interface FixtureVocabulary {
  id: number;
  word: string;
  meaning: string;
  pos: string;
}

export interface RunFixtures {
  runId: string;
  user: {
    id: number;
    username: string;
    email: string;
    password: string;
  };
  collectionId: number;
  pathId: number;
  pathTitle: string;
  passageId: number;
  passageTitle: string;
  stageId: number;
  stageTitle: string;
  vocabularyIds: number[];
  vocabularies: FixtureVocabulary[];
  questionIds: number[];
  questions: FixtureQuestion[];
  progressIds: number[];
}

const FIXTURES_DIR = path.resolve(__dirname, '../.run');
const FIXTURES_PATH = path.join(FIXTURES_DIR, 'fixtures.json');

export function readFixtures(): RunFixtures {
  if (!fs.existsSync(FIXTURES_PATH)) {
    throw new Error(`Fixtures file not found at ${FIXTURES_PATH}. Ensure globalSetup ran.`);
  }
  const content = fs.readFileSync(FIXTURES_PATH, 'utf8');
  return JSON.parse(content) as RunFixtures;
}

export async function globalSetup(): Promise<void> {
  const databaseUrl = getDatabaseUrl();
  const runId = `e2e${Date.now()}`;
  const username = runId;
  const email = `${runId}@memofit.test`;
  const password = `Password@${runId}`;
  const passwordHash = hashSync(password, 10);

  const pathTitle = `${runId} Path C1`;
  const passageTitle = `${runId} Passage`;
  const stageTitle = `${runId} Stage 1`;
  const collectionTitle = `${runId} Collection`;

  const client = new Client({ connectionString: databaseUrl });
  await client.connect();

  const setupSql = `
WITH u AS (
  INSERT INTO users (username, email, password_hash, role, status, is_delete)
  VALUES ('${username}', '${email}', '${passwordHash}', 'USER', 'ACTIVE', '0')
  RETURNING id
),
g AS (
  INSERT INTO user_study_goals (user_id, target_band, daily_target_minutes, daily_words_target)
  SELECT id, 'C1', 15, 10 FROM u
  RETURNING id
),
c AS (
  INSERT INTO collections (user_id, title, description, is_system, is_public, is_delete)
  SELECT id, '${collectionTitle}', 'Fixture collection for ${runId}', false, true, '0' FROM u
  RETURNING id
),
v AS (
  INSERT INTO vocabularies (collection_id, word, meaning, pos, ipa, is_delete)
  SELECT c.id, w.word, w.meaning, w.pos, w.ipa, '0'::bit
  FROM c, (VALUES 
    ('collaborate', 'Hợp tác cùng nhau', 'verb', '/kəˈlæb.ə.reɪt/'),
    ('innovative', 'Sáng tạo đổi mới', 'adj', '/ˈɪn.ə.veɪ.tɪv/'),
    ('productivity', 'Năng suất làm việc', 'noun', '/ˌprɒd.ʌkˈtɪv.ə.ti/'),
    ('efficient', 'Hiệu quả tối ưu', 'adj', '/ɪˈfɪʃ.ənt/'),
    ('strategy', 'Chiến lược phát triển', 'noun', '/ˈstræt.ə.dʒi/')
  ) AS w(word, meaning, pos, ipa)
  RETURNING id, word, meaning, pos
),
lp AS (
  INSERT INTO learning_paths (title, target_band, description, order_index, is_delete)
  VALUES ('${pathTitle}', 'C1', 'Fixture path for ${runId}', 1, '0')
  RETURNING id
),
rp AS (
  INSERT INTO reading_passages (title, content, level, is_delete)
  VALUES ('${passageTitle}', 'In modern business, teams collaborate on innovative solutions to boost productivity and efficiency in every project.', 'C1', '0')
  RETURNING id
),
ps AS (
  INSERT INTO path_stages (path_id, passage_id, collection_id, title, order_index, is_delete)
  SELECT lp.id, rp.id, c.id, '${stageTitle}', 1, '0'
  FROM lp, rp, c
  RETURNING id
),
q AS (
  INSERT INTO questions (stage_id, passage_id, vocabulary_id, question_type, question_text, options, correct_answer, wrong_answers, is_approved, is_delete)
  SELECT ps.id, rp.id, (SELECT id FROM v WHERE word = 'collaborate'), 'MULTIPLE_CHOICE'::question_mode, 'Từ nào có nghĩa là hợp tác cùng nhau?', '["collaborate", "compete", "ignore", "divide"]'::jsonb, 'collaborate', '["compete", "ignore", "divide"]'::jsonb, true, '0'::bit FROM ps, rp
  UNION ALL
  SELECT ps.id, rp.id, (SELECT id FROM v WHERE word = 'innovative'), 'MULTIPLE_CHOICE'::question_mode, 'Từ nào có nghĩa là sáng tạo đổi mới?', '["innovative", "traditional", "boring", "passive"]'::jsonb, 'innovative', '["traditional", "boring", "passive"]'::jsonb, true, '0'::bit FROM ps, rp
  UNION ALL
  SELECT ps.id, rp.id, (SELECT id FROM v WHERE word = 'productivity'), 'MULTIPLE_CHOICE'::question_mode, 'Từ nào có nghĩa là năng suất làm việc?', '["productivity", "laziness", "slowness", "delay"]'::jsonb, 'productivity', '["laziness", "slowness", "delay"]'::jsonb, true, '0'::bit FROM ps, rp
  RETURNING id, question_text, options, correct_answer, wrong_answers
),
uvp AS (
  INSERT INTO user_vocabulary_progress (user_id, vocabulary_id, repetitions, interval_days, ease_factor, status, next_review_date, is_delete)
  SELECT u.id, v.id, 1, 1, 2.5, 'learning'::status_type, (NOW() AT TIME ZONE 'UTC') - interval '1 hour', '0'::bit
  FROM u, v
  WHERE v.word IN ('collaborate', 'innovative', 'productivity')
  RETURNING id
)
SELECT json_build_object(
  'userId', (SELECT id FROM u),
  'collectionId', (SELECT id FROM c),
  'pathId', (SELECT id FROM lp),
  'passageId', (SELECT id FROM rp),
  'stageId', (SELECT id FROM ps),
  'vocabularies', (SELECT json_agg(json_build_object('id', id, 'word', word, 'meaning', meaning, 'pos', pos)) FROM v),
  'questions', (SELECT json_agg(json_build_object('id', id, 'text', question_text, 'options', options, 'correctAnswer', correct_answer, 'wrongAnswers', wrong_answers)) FROM q),
  'progressIds', (SELECT json_agg(id) FROM uvp)
) AS fixtures;
  `;

  try {
    const res = await client.query(setupSql);
    const row = res.rows[0].fixtures;

    const fixtures: RunFixtures = {
      runId,
      user: {
        id: row.userId,
        username,
        email,
        password
      },
      collectionId: row.collectionId,
      pathId: row.pathId,
      pathTitle,
      passageId: row.passageId,
      passageTitle,
      stageId: row.stageId,
      stageTitle,
      vocabularyIds: row.vocabularies.map((v: any) => v.id),
      vocabularies: row.vocabularies,
      questionIds: row.questions.map((q: any) => q.id),
      questions: row.questions,
      progressIds: row.progressIds
    };

    if (!fs.existsSync(FIXTURES_DIR)) {
      fs.mkdirSync(FIXTURES_DIR, { recursive: true });
    }
    fs.writeFileSync(FIXTURES_PATH, JSON.stringify(fixtures, null, 2), 'utf8');
  } finally {
    await client.end();
  }
}

export async function globalTeardown(): Promise<void> {
  const databaseUrl = getDatabaseUrl();
  let fixtures: RunFixtures | null = null;

  if (fs.existsSync(FIXTURES_PATH)) {
    try {
      fixtures = JSON.parse(fs.readFileSync(FIXTURES_PATH, 'utf8'));
    } catch {
      fixtures = null;
    }
  }

  const client = new Client({ connectionString: databaseUrl });
  await client.connect();

  try {
    if (fixtures) {
      const { user, stageId, passageId, pathId, collectionId, vocabularyIds, questionIds, progressIds, runId } = fixtures;
      const progressList = progressIds.join(',');
      const questionList = questionIds.join(',');
      const vocabList = vocabularyIds.join(',');

      await client.query(`
        BEGIN;
        DELETE FROM quiz_results WHERE session_id IN (SELECT id FROM quiz_sessions WHERE user_id = ${user.id});
        DELETE FROM quiz_sessions WHERE user_id = ${user.id};
        DELETE FROM user_saved_vocabularies WHERE user_id = ${user.id};
        DELETE FROM password_resets WHERE user_id = ${user.id};
        DELETE FROM subscription_orders WHERE user_id = ${user.id};
        DELETE FROM user_subscriptions WHERE user_id = ${user.id};
        DELETE FROM user_path_progress WHERE user_id = ${user.id} OR stage_id = ${stageId};
        DELETE FROM user_streak_history WHERE user_id = ${user.id};
        DELETE FROM user_study_goals WHERE user_id = ${user.id};
        DELETE FROM user_vocabulary_progress WHERE id IN (${progressList}) OR user_id = ${user.id} OR vocabulary_id IN (${vocabList});
        DELETE FROM user_saved_vocabularies WHERE vocabulary_id IN (${vocabList});
        DELETE FROM quiz_results WHERE vocabulary_id IN (${vocabList}) OR question_id IN (${questionList});
        DELETE FROM questions WHERE id IN (${questionList}) OR stage_id = ${stageId};
        DELETE FROM path_stages WHERE id = ${stageId};
        DELETE FROM reading_passages WHERE id = ${passageId};
        DELETE FROM learning_paths WHERE id = ${pathId};
        DELETE FROM vocabularies WHERE id IN (${vocabList}) OR collection_id = ${collectionId};
        DELETE FROM collections WHERE id = ${collectionId};
        DELETE FROM users WHERE id = ${user.id};
        COMMIT;
      `);

      const pattern = `${runId}%`;
      await client.query(`
        BEGIN;
        DELETE FROM quiz_results WHERE session_id IN (SELECT id FROM quiz_sessions WHERE user_id IN (SELECT id FROM users WHERE email LIKE '${pattern}' OR username LIKE '${pattern}'));
        DELETE FROM quiz_sessions WHERE user_id IN (SELECT id FROM users WHERE email LIKE '${pattern}' OR username LIKE '${pattern}');
        DELETE FROM user_saved_vocabularies WHERE user_id IN (SELECT id FROM users WHERE email LIKE '${pattern}' OR username LIKE '${pattern}');
        DELETE FROM password_resets WHERE user_id IN (SELECT id FROM users WHERE email LIKE '${pattern}' OR username LIKE '${pattern}');
        DELETE FROM subscription_orders WHERE user_id IN (SELECT id FROM users WHERE email LIKE '${pattern}' OR username LIKE '${pattern}');
        DELETE FROM user_subscriptions WHERE user_id IN (SELECT id FROM users WHERE email LIKE '${pattern}' OR username LIKE '${pattern}');
        DELETE FROM user_vocabulary_progress WHERE user_id IN (SELECT id FROM users WHERE email LIKE '${pattern}' OR username LIKE '${pattern}');
        DELETE FROM user_path_progress WHERE user_id IN (SELECT id FROM users WHERE email LIKE '${pattern}' OR username LIKE '${pattern}');
        DELETE FROM user_streak_history WHERE user_id IN (SELECT id FROM users WHERE email LIKE '${pattern}' OR username LIKE '${pattern}');
        DELETE FROM user_study_goals WHERE user_id IN (SELECT id FROM users WHERE email LIKE '${pattern}' OR username LIKE '${pattern}');
        DELETE FROM questions WHERE stage_id IN (SELECT id FROM path_stages WHERE title LIKE '${pattern}');
        DELETE FROM path_stages WHERE title LIKE '${pattern}';
        DELETE FROM reading_passages WHERE title LIKE '${pattern}';
        DELETE FROM learning_paths WHERE title LIKE '${pattern}';
        DELETE FROM vocabularies WHERE collection_id IN (SELECT id FROM collections WHERE title LIKE '${pattern}');
        DELETE FROM collections WHERE title LIKE '${pattern}';
        DELETE FROM users WHERE email LIKE '${pattern}' OR username LIKE '${pattern}';
        COMMIT;
      `);
    }

    await client.query(`
      BEGIN;
      DELETE FROM quiz_results WHERE session_id IN (SELECT id FROM quiz_sessions WHERE user_id IN (SELECT id FROM users WHERE email LIKE 'e2e%@memofit.test'));
      DELETE FROM quiz_sessions WHERE user_id IN (SELECT id FROM users WHERE email LIKE 'e2e%@memofit.test');
      DELETE FROM user_saved_vocabularies WHERE user_id IN (SELECT id FROM users WHERE email LIKE 'e2e%@memofit.test');
      DELETE FROM password_resets WHERE user_id IN (SELECT id FROM users WHERE email LIKE 'e2e%@memofit.test');
      DELETE FROM subscription_orders WHERE user_id IN (SELECT id FROM users WHERE email LIKE 'e2e%@memofit.test');
      DELETE FROM user_subscriptions WHERE user_id IN (SELECT id FROM users WHERE email LIKE 'e2e%@memofit.test');
      DELETE FROM user_vocabulary_progress WHERE user_id IN (SELECT id FROM users WHERE email LIKE 'e2e%@memofit.test');
      DELETE FROM user_path_progress WHERE user_id IN (SELECT id FROM users WHERE email LIKE 'e2e%@memofit.test');
      DELETE FROM user_streak_history WHERE user_id IN (SELECT id FROM users WHERE email LIKE 'e2e%@memofit.test');
      DELETE FROM user_study_goals WHERE user_id IN (SELECT id FROM users WHERE email LIKE 'e2e%@memofit.test');
      DELETE FROM questions WHERE stage_id IN (SELECT id FROM path_stages WHERE title LIKE 'e2e%');
      DELETE FROM path_stages WHERE title LIKE 'e2e%';
      DELETE FROM reading_passages WHERE title LIKE 'e2e%';
      DELETE FROM learning_paths WHERE title LIKE 'e2e%';
      DELETE FROM vocabularies WHERE collection_id IN (SELECT id FROM collections WHERE title LIKE 'e2e%');
      DELETE FROM collections WHERE title LIKE 'e2e%';
      DELETE FROM users WHERE email LIKE 'e2e%@memofit.test';
      COMMIT;
    `);

    if (fs.existsSync(FIXTURES_PATH)) {
      fs.unlinkSync(FIXTURES_PATH);
    }
  } finally {
    await client.end();
  }
}
