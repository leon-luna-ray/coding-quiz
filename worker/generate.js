import { DIFFICULTIES } from '../shared/languages.js';

const MODEL = 'gemini-3.5-flash-lite';
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;
const ANSWER_COUNT = 4;

const QUESTIONS_SCHEMA = {
  type: 'array',
  items: {
    type: 'object',
    properties: {
      difficulty: { type: 'string', enum: DIFFICULTIES },
      question: { type: 'string' },
      code: { type: ['string', 'null'] },
      answers: {
        type: 'array',
        items: { type: 'string' },
        minItems: ANSWER_COUNT,
        maxItems: ANSWER_COUNT,
      },
      correct_index: { type: 'integer', minimum: 0, maximum: ANSWER_COUNT - 1 },
    },
    required: ['difficulty', 'question', 'code', 'answers', 'correct_index'],
  },
};

const CHECK_SCHEMA = {
  type: 'array',
  items: {
    type: 'object',
    properties: {
      number: { type: 'integer' },
      reasoning: { type: 'string' },
      // -1 means no answer, or more than one, is correct
      correct_index: { type: 'integer', minimum: -1, maximum: ANSWER_COUNT - 1 },
    },
    required: ['number', 'reasoning', 'correct_index'],
  },
};

const askGemini = async (apiKey, prompt, schema) => {
  const response = await fetch(GEMINI_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: 'application/json', responseJsonSchema: schema },
    }),
    signal: AbortSignal.timeout(120_000),
  });

  if (!response.ok) {
    throw new Error(`Gemini returned ${response.status}: ${(await response.text()).slice(0, 300)}`);
  }

  const data = await response.json();
  const text = data.candidates?.[0]?.content?.parts?.map((part) => part.text ?? '').join('');
  if (!text) throw new Error('Gemini returned no text');
  return JSON.parse(text);
};

// Two questions with the same key are duplicates. Code counts, because
// "What does this print?" is a different question for each snippet.
export const questionKey = ({ question, code }) =>
  `${question} ${code ?? ''}`.toLowerCase().replace(/\s+/g, ' ').trim();

export const isValidQuestion = (question) => {
  if (!question || typeof question.question !== 'string' || !question.question.trim()) return false;
  if (question.code != null && typeof question.code !== 'string') return false;
  if (!DIFFICULTIES.includes(question.difficulty)) return false;

  const { answers, correct_index: correct } = question;
  if (!Array.isArray(answers) || answers.length !== ANSWER_COUNT) return false;
  if (!answers.every((answer) => typeof answer === 'string' && answer.trim())) return false;
  if (new Set(answers.map((answer) => answer.trim())).size !== ANSWER_COUNT) return false;
  return Number.isInteger(correct) && correct >= 0 && correct < ANSWER_COUNT;
};

// Models favor some positions for the right answer, so mix them up before saving
export const shuffleAnswers = (question, random = Math.random) => {
  const order = question.answers.map((_, index) => index);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return {
    ...question,
    answers: order.map((index) => question.answers[index]),
    correct_index: order.indexOf(question.correct_index),
  };
};

const writePrompt = (language, counts, existing) => `
Write multiple-choice quiz questions about ${language}.

How many: ${DIFFICULTIES.filter((d) => counts[d]).map((d) => `${counts[d]} ${d}`).join(', ')}.
easy = a beginner in their first month knows it. medium = a working developer knows it. hard = tests deep understanding, not obscure trivia.

Rules:
- Exactly 4 different answers, with exactly 1 that is correct. The other 3 must be clearly wrong, not just less good.
- Every fact must be true for current versions of ${language}. Avoid questions whose answer depends on version, compiler, platform or opinion.
- Cover a wide mix of topics. Don't ask the same thing twice in different words.
- "question" is plain text. Put short code in \`backticks\`. No other markdown.
- If the question needs a snippet, put it in "code" as raw code with real line breaks and no backtick fences. Otherwise "code" is null.
- Trace any snippet step by step before choosing the correct answer.
- Keep answers short. No "A:" labels, "all of the above" or "none of the above".
- The question must not give away its own answer.
${existing.length ? `\nThese questions already exist. Don't repeat them or ask about the same fact:\n${existing.map((q) => `- ${q}`).join('\n')}` : ''}`;

const checkPrompt = (language, questions) => `
Answer these ${language} multiple-choice questions. Work each one out carefully in "reasoning" first, tracing any code line by line.
If no answer is correct, or more than one is, use -1 for correct_index. Indexes start at 0.

${JSON.stringify(questions.map(({ question, code, answers }, number) => ({ number, question, code, answers })), null, 2)}`;

// Writes new questions, then keeps only those Gemini also answers correctly without seeing the key.
// counts is e.g. { easy: 1 }. existing is a list of question texts to avoid.
export const generateQuestions = async ({ apiKey, language, counts, existing = [] }) => {
  const written = await askGemini(apiKey, writePrompt(language, counts, existing), QUESTIONS_SCHEMA);
  if (!Array.isArray(written)) throw new Error('Gemini did not return a list of questions');

  const questions = written
    .filter((question) => isValidQuestion(question) && counts[question.difficulty])
    .map((question) => shuffleAnswers({ ...question, code: question.code?.trim() ? question.code : null }));
  if (!questions.length) return [];

  const checks = await askGemini(apiKey, checkPrompt(language, questions), CHECK_SCHEMA);
  return questions.filter((question, number) =>
    checks.some((check) => check.number === number && check.correct_index === question.correct_index));
};
