// Writes the starting question bank to migrations/0002_seed.sql.
// Run with: pnpm seed
// Finished languages are saved in .wrangler/seed.json, so a stopped run picks up where it left off.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dailyTopic, pacificDate } from '../shared/daily.js';
import { DIFFICULTIES, LANGUAGES } from '../shared/languages.js';
import { generateQuestions, questionKey } from '../worker/generate.js';

const TARGET = { easy: 7, medium: 7, hard: 6 };
const SPARES = 3; // extra per difficulty, since the answer check drops some
const MAX_ROUNDS = 5;
const PARALLEL = 3;
const CACHE = new URL('../.wrangler/seed.json', import.meta.url);
const OUTPUT = new URL('../migrations/0002_seed.sql', import.meta.url);

const apiKey = process.env.GOOGLE_GEMINI_API_KEY;
if (!apiKey) throw new Error('Set GOOGLE_GEMINI_API_KEY in .dev.vars');

const loadCache = () => {
  try {
    return JSON.parse(readFileSync(CACHE, 'utf8'));
  } catch {
    return {};
  }
};
const bank = loadCache();
mkdirSync(new URL('.', CACHE), { recursive: true });

const missing = (questions) =>
  Object.fromEntries(DIFFICULTIES
    .map((d) => [d, TARGET[d] - questions.filter((q) => q.difficulty === d).length])
    .filter(([, count]) => count > 0));

const seedLanguage = async ({ slug, label }) => {
  const questions = (bank[slug] ??= []);

  for (let round = 0; round < MAX_ROUNDS; round++) {
    const need = missing(questions);
    if (!Object.keys(need).length) break;
    try {
      const counts = Object.fromEntries(Object.entries(need).map(([d, n]) => [d, n + SPARES]));
      const existing = questions.map((q) => [q.question, q.code].filter(Boolean).join(' '));
      const fresh = await generateQuestions({ apiKey, language: label, counts, existing });
      const keys = new Set(questions.map(questionKey));
      for (const question of fresh) {
        if (keys.has(questionKey(question)) || !missing(questions)[question.difficulty]) continue;
        keys.add(questionKey(question));
        questions.push(question);
      }
      writeFileSync(CACHE, JSON.stringify(bank, null, 2));
    } catch (error) {
      console.error(`${label}: ${error.message}`);
      await new Promise((resolve) => setTimeout(resolve, 15_000));
    }
  }
  console.log(`${label}: ${questions.length} questions`);
};

const queue = [...LANGUAGES];
await Promise.all(Array.from({ length: PARALLEL }, async () => {
  while (queue.length) await seedLanguage(queue.shift());
}));

const short = LANGUAGES.filter(({ slug }) => Object.keys(missing(bank[slug])).length);
if (short.length) {
  console.error(`Not finished: ${short.map((l) => l.label).join(', ')}. Run this again to fill them in.`);
  process.exit(1);
}

const sql = (value) => (value === null ? 'NULL' : typeof value === 'number' ? value : `'${value.replaceAll("'", "''")}'`);
const today = pacificDate();
const firstDaily = bank[dailyTopic(today).language.slug][0];

const rows = LANGUAGES.flatMap(({ slug }) => bank[slug].map((q) => {
  const values = [slug, q.difficulty, q.question, q.code, JSON.stringify(q.answers), q.correct_index, questionKey(q), q === firstDaily ? today : null];
  return `INSERT INTO questions (language, difficulty, question, code, answers, correct_index, question_key, daily_date) VALUES (${values.map(sql).join(', ')});`;
}));
writeFileSync(OUTPUT, `-- Starting question bank, written by scripts/seed.mjs\n${rows.join('\n')}\n`);
console.log(`Wrote ${rows.length} questions`);
