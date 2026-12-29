const { generateAiJson } = require('./geminiClient');

const generateMultipleChoice = async (vocab) => {
  const prompt = `
    Task: Create 1 TOEIC multiple-choice vocabulary question in a workplace context.
    Word: "${vocab.word}", Meaning: "${vocab.meaning}", Part of Speech: "${vocab.pos || 'N/A'}"
    
    Requirements:
    1. question_text: A natural TOEIC sentence with "___" where the word should be.
    2. correct_answer: The correct word ("${vocab.word}").
    3. wrong_answers: 3 plausible distractors of the SAME part of speech.

    Return JSON:
    {
      "question_text": "...",
      "correct_answer": "${vocab.word.replace(/"/g, '\\"')}",
      "wrong_answers": ["wrong1", "wrong2", "wrong3"]
    }
  `;

  return generateAiJson(prompt);
};

const generateClozeTest = async (vocab) => {
  const exampleSentence =
    vocab.example_sentence ||
    'Many companies believe that clear communication improves team efficiency.';

  const prompt = `
    Task: Create 1 TOEIC cloze test sentence.
    Word: "${vocab.word}", Meaning: "${vocab.meaning}", Example: "${exampleSentence}"
    
    Requirements:
    1. question_text: A natural business sentence with "___" where "${vocab.word}" belongs.
    2. correct_answer: "${vocab.word}".
    3. wrong_answers: 3 distractors of same part of speech.

    Return JSON:
    {
      "question_text": "Sentence with ___",
      "correct_answer": "${vocab.word.replace(/"/g, '\\"')}",
      "wrong_answers": ["distractor1", "distractor2", "distractor3"]
    }
  `;

  return generateAiJson(prompt);
};

const generateReadingPassage = async (topic, targetBand, targetWords = []) => {
  const wordsList = Array.isArray(targetWords) && targetWords.length > 0 ? targetWords.join(', ') : 'general business terms';

  const prompt = `
    Task: Write an authentic TOEIC Part 6/7 business passage (email, memo, or announcement) at CEFR level ${targetBand || 'B1'} about "${topic}".
    Naturally incorporate these target words: ${wordsList}.
    Length: 90 to 150 words.

    Return JSON:
    {
      "title": "Short professional title",
      "content": "Full passage text...",
      "highlighted_words": ["word1", "word2"]
    }
  `;

  return generateAiJson(prompt);
};

const generateBatchQuestions = async (vocabularies, questionType = 'MULTIPLE_CHOICE') => {
  if (!Array.isArray(vocabularies) || vocabularies.length === 0) {
    return [];
  }
  if (vocabularies.length === 1) {
    const vocab = vocabularies[0];
    const generated = questionType === 'CLOZE_TEST'
      ? await generateClozeTest(vocab)
      : await generateMultipleChoice(vocab);
    return [
      {
        vocabulary_id: vocab.id,
        question_type: questionType,
        question_text: generated.question_text,
        correct_answer: generated.correct_answer,
        wrong_answers: generated.wrong_answers,
        options: [generated.correct_answer, ...generated.wrong_answers].sort(() => Math.random() - 0.5)
      }
    ];
  }

  const vocabList = vocabularies.map((v) => ({
    vocabulary_id: v.id,
    word: v.word,
    meaning: v.meaning,
    pos: v.pos || 'N/A'
  }));
  const taskLabel = questionType === 'CLOZE_TEST' ? 'cloze test sentence' : 'multiple-choice vocabulary question';
  const prompt = `
    Task: Create ${vocabList.length} TOEIC ${taskLabel} items in a workplace context, exactly 1 item for each vocabulary entry below.
    Vocabularies: ${JSON.stringify(vocabList)}

    Requirements for each item:
    1. vocabulary_id: Exact matching vocabulary_id from the input.
    2. question_text: A natural TOEIC sentence with "___" where the word belongs.
    3. correct_answer: The exact "word" from the input.
    4. wrong_answers: 3 plausible distractors of the SAME part of speech.

    Return JSON:
    {
      "items": [
        {
          "vocabulary_id": 1,
          "question_text": "...",
          "correct_answer": "...",
          "wrong_answers": ["wrong1", "wrong2", "wrong3"]
        }
      ]
    }
  `;

  const parsed = await generateAiJson(prompt, { handleRateLimit: true });
  const items = Array.isArray(parsed.items) ? parsed.items : [];
  const byId = new Map(items.map((item) => [Number(item.vocabulary_id), item]));

  return vocabularies
    .map((vocab, index) => {
      const item = byId.get(vocab.id) || items[index];
      if (!item || !item.question_text || !Array.isArray(item.wrong_answers)) {
        return null;
      }
      const correctAnswer = item.correct_answer || vocab.word;
      return {
        vocabulary_id: vocab.id,
        question_type: questionType,
        question_text: item.question_text,
        correct_answer: correctAnswer,
        wrong_answers: item.wrong_answers.slice(0, 3),
        options: [correctAnswer, ...item.wrong_answers.slice(0, 3)].sort(() => Math.random() - 0.5)
      };
    })
    .filter(Boolean);
};

const generateIsomorphicQuestions = async ({
  templateQuestion,
  vocabularies = [],
  count = 3,
  skill,
  toeicPart
}) => {
  const vocabSummary = vocabularies.length > 0
    ? vocabularies.map((v) => `${v.word} (${v.pos || 'word'} - ${v.meaning})`).join('; ')
    : 'standard TOEIC workplace vocabulary';

  const prompt = `
    Task: Perform Isomorphic Few-Shot TOEIC Question Generation based on the reference template below.
    Analyze this verified Reference Template closely (exact structure, trap style, difficulty, and grammar focus):
    - Skill: ${skill || templateQuestion.skill || 'READING'}
    - TOEIC Part: ${toeicPart || templateQuestion.toeic_part || 'PART_5'}
    - Question Type: ${templateQuestion.question_type}
    - Grammar Focus: ${templateQuestion.grammar_point || 'General TOEIC grammar'}
    - Template Question: "${templateQuestion.question_text}"
    - Template Options: ${JSON.stringify(templateQuestion.options || [])}
    - Template Correct Answer: "${templateQuestion.correct_answer}"
    - Template Explanation: "${templateQuestion.explanation || ''}"

    Target Vocabulary from Learner Foundation: ${vocabSummary}

    Generate ${count} BRAND-NEW isomorphic TOEIC items in completely new workplace scenarios (e.g., logistics, contracts, travel, HR, finance) preserving the EXACT grammatical trap pattern and option plausibility of the reference template.

    Return JSON:
    {
      "items": [
        {
          "question_text": "...",
          "options": ["...", "...", "...", "..."],
          "correct_answer": "...",
          "explanation": "Giải thích ngắn gọn bằng tiếng Việt lý do đáp án đúng và bẫy đáp án sai",
          "grammar_point": "...",
          "vocabulary_tags": ["word1", "word2"]
        }
      ]
    }
  `;

  const parsed = await generateAiJson(prompt);
  const items = Array.isArray(parsed.items) ? parsed.items : [];

  return items.slice(0, count).map((item) => {
    const options = Array.isArray(item.options) ? item.options.map((o) => String(o).trim()).filter(Boolean) : [];
    const correct = String(item.correct_answer || '').trim();
    const wrong = options.filter((o) => o !== correct);
    return {
      question_text: String(item.question_text || '').trim(),
      options: options.length > 0 ? options : null,
      correct_answer: correct,
      wrong_answers: wrong.length > 0 ? wrong : null,
      explanation: String(item.explanation || '').trim(),
      grammar_point: String(item.grammar_point || templateQuestion.grammar_point || '').trim(),
      vocabulary_tags: Array.isArray(item.vocabulary_tags) ? item.vocabulary_tags : []
    };
  }).filter((i) => i.question_text && i.correct_answer);
};

module.exports = {
  generateMultipleChoice,
  generateClozeTest,
  generateReadingPassage,
  generateBatchQuestions,
  generateIsomorphicQuestions
};
