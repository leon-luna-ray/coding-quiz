import { DIFFICULTIES } from '../shared/languages.js';
import { dailyTopic, nextDate, pacificDate } from '../shared/daily.js';
import { generateQuestions, questionKey } from './generate.js';

const QUIZ_MIX = { easy: 4, medium: 4, hard: 2 };
const COLUMNS = 'id, language, difficulty, question, code, answers, correct_index';

const toQuestion = ({ correct_index: correctIndex, answers, ...row }) => ({
  ...row,
  answers: JSON.parse(answers),
  correctIndex,
});

// recentIds is newest first. Unseen questions are picked first, then the ones seen longest ago.
export const getPracticeQuiz = async (db, language, recentIds = []) => {
  const recent = JSON.stringify(recentIds);
  const results = await db.batch(DIFFICULTIES.map((difficulty) =>
    db.prepare(`
      SELECT ${COLUMNS} FROM questions
      WHERE language = ? AND difficulty = ?
      ORDER BY COALESCE((SELECT MIN(key) FROM json_each(?) WHERE value = questions.id), 1000000) DESC, RANDOM()
      LIMIT ?
    `).bind(language, difficulty, recent, QUIZ_MIX[difficulty])));
  return results.flatMap(({ results: rows }) => rows.map(toQuestion));
};

export const getDailyQuestion = async (db, now = new Date()) => {
  const row = await db.prepare(`
    SELECT ${COLUMNS}, daily_date AS date FROM questions
    WHERE daily_date <= ? ORDER BY daily_date DESC LIMIT 1
  `).bind(pacificDate(now)).first();
  if (!row) return null;
  const { date, ...question } = row;
  return { date, question: toQuestion(question) };
};

// Creates tomorrow's question. Runs several times each evening: once one run succeeds the rest
// do nothing, and the last run features an existing question if they all failed.
export const createDailyQuestion = async ({ db, apiKey, now, isLastRun, generate = generateQuestions }) => {
  const date = nextDate(pacificDate(now));
  const taken = await db.prepare('SELECT id FROM questions WHERE daily_date = ?').bind(date).first();
  if (taken) return 'exists';

  const { language, difficulty } = dailyTopic(date);
  try {
    const { results: rows } = await db
      .prepare('SELECT question, code FROM questions WHERE language = ? ORDER BY id DESC LIMIT 200')
      .bind(language.slug)
      .all();
    const [question] = await generate({
      apiKey,
      language: language.topic ?? language.label,
      counts: { [difficulty]: 1 },
      existing: rows.map((row) => [row.question, row.code].filter(Boolean).join(' ')),
    });
    if (!question) throw new Error('no question passed the checks');

    const { meta } = await db.prepare(`
      INSERT INTO questions (language, difficulty, question, code, answers, correct_index, question_key, daily_date)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT DO NOTHING
    `).bind(
      language.slug, question.difficulty, question.question, question.code,
      JSON.stringify(question.answers), question.correct_index, questionKey(question), date,
    ).run();
    if (!meta.changes) throw new Error('question already exists');
    return 'created';
  } catch (error) {
    console.error(`Daily question for ${date} (${language.label}) failed:`, error.message);
    if (!isLastRun) return 'failed';
  }

  await db.prepare(`
    UPDATE questions SET daily_date = ? WHERE id = (
      SELECT id FROM questions WHERE language = ? AND daily_date IS NULL ORDER BY RANDOM() LIMIT 1
    )
  `).bind(date, language.slug).run();
  return 'reused';
};
