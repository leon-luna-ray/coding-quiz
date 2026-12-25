import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { dailyTopic, nextDate, pacificDate } from '../shared/daily.js';
import { LANGUAGES } from '../shared/languages.js';
import { createDailyQuestion, getDailyQuestion, getPracticeQuiz } from '../worker/quiz.js';

// The parts of the D1 API that quiz.js uses, on Node's built-in SQLite
const createDb = () => {
  const sqlite = new DatabaseSync(':memory:');
  sqlite.exec(readFileSync(new URL('../migrations/0001_init.sql', import.meta.url), 'utf8'));
  const prepare = (sql, params = []) => ({
    bind: (...values) => prepare(sql, values),
    all: async () => ({ results: sqlite.prepare(sql).all(...params) }),
    first: async () => sqlite.prepare(sql).get(...params) ?? null,
    run: async () => ({ meta: { changes: Number(sqlite.prepare(sql).run(...params).changes) } }),
  });
  return { sqlite, prepare, batch: (statements) => Promise.all(statements.map((s) => s.all())) };
};

let db;
beforeEach(() => {
  db = createDb();
  const insert = db.sqlite.prepare(`INSERT INTO questions (language, difficulty, question, answers, correct_index, question_key)
    VALUES (?, ?, ?, '["a","b","c","d"]', 0, ?)`);
  for (const { slug } of LANGUAGES) {
    for (const [difficulty, count] of [['easy', 7], ['medium', 7], ['hard', 6]]) {
      for (let i = 0; i < count; i++) insert.run(slug, difficulty, `${difficulty} ${i}`, `${difficulty} ${i}`);
    }
  }
});
const count = () => db.sqlite.prepare('SELECT COUNT(*) AS n FROM questions').get().n;

describe('getPracticeQuiz', () => {
  it('returns 10 questions in one language, easiest first', async () => {
    const quiz = await getPracticeQuiz(db, 'python');
    expect(quiz.map((q) => q.difficulty)).toEqual([...Array(4).fill('easy'), ...Array(4).fill('medium'), 'hard', 'hard']);
    expect(new Set(quiz.map((q) => q.id)).size).toBe(10);
    expect(quiz.every((q) => q.language === 'python')).toBe(true);
    expect(quiz[0]).toMatchObject({ answers: ['a', 'b', 'c', 'd'], correctIndex: 0 });
  });

  it('prefers unseen questions, then the ones seen longest ago', async () => {
    const easy = db.sqlite.prepare("SELECT id FROM questions WHERE language = 'go' AND difficulty = 'easy'").all().map((r) => r.id);
    const recent = easy.slice(0, 5); // newest first, so 2 are unseen
    const picked = (await getPracticeQuiz(db, 'go', recent)).filter((q) => q.difficulty === 'easy').map((q) => q.id);
    expect(picked.sort()).toEqual([easy[5], easy[6], easy[4], easy[3]].sort());
  });
});

describe('daily question', () => {
  const evening = new Date('2027-01-05T03:00:00Z'); // 7pm on Jan 4 Pacific
  const question = { difficulty: 'easy', question: 'New?', code: null, answers: ['w', 'x', 'y', 'z'], correct_index: 3 };
  const run = (options) => createDailyQuestion({ db, now: evening, isLastRun: false, generate: async () => [question], ...options });

  it('adds one question for tomorrow, once', async () => {
    const before = count();
    expect(await run()).toBe('created');
    expect(await run()).toBe('exists');
    expect(count()).toBe(before + 1);

    expect(await getDailyQuestion(db, evening)).toBeNull(); // not shown early
    const daily = await getDailyQuestion(db, new Date('2027-01-05T08:00:00Z'));
    expect(daily).toMatchObject({ date: '2027-01-05', question: { question: 'New?', language: dailyTopic('2027-01-05').language.slug } });
  });

  it('retries after a failure, then features an existing question on the last run', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const before = count();
    const generate = async () => { throw new Error('busy'); };
    expect(await run({ generate })).toBe('failed');
    expect(await run({ generate, isLastRun: true })).toBe('reused');
    expect(count()).toBe(before);
    expect((await getDailyQuestion(db, new Date('2027-01-05T20:00:00Z'))).date).toBe('2027-01-05');
  });
});

describe('dates', () => {
  it('changes day at midnight Pacific, in winter and summer', () => {
    expect(pacificDate(new Date('2027-01-05T07:59:00Z'))).toBe('2027-01-04');
    expect(pacificDate(new Date('2027-01-05T08:00:00Z'))).toBe('2027-01-05');
    expect(pacificDate(new Date('2027-07-05T07:00:00Z'))).toBe('2027-07-05');
    expect(nextDate('2027-12-31')).toBe('2028-01-01');
  });

  it('gives every popular language a turn at each difficulty', () => {
    const topics = new Set();
    for (let date = '2027-01-01', i = 0; i < 45; i++, date = nextDate(date)) {
      const { language, difficulty } = dailyTopic(date);
      topics.add(`${language.slug} ${difficulty}`);
    }
    expect(topics.size).toBe(45);
  });
});
