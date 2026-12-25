import { DIFFICULTIES, POPULAR_LANGUAGES } from './languages.js';

const DAY_MS = 24 * 60 * 60 * 1000;

// en-CA formats dates as YYYY-MM-DD
const pacificFormat = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/Los_Angeles',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

// The question of the day changes at midnight Pacific
export const pacificDate = (now = new Date()) => pacificFormat.format(now);

export const nextDate = (date) =>
  new Date(Date.parse(date) + DAY_MS).toISOString().slice(0, 10);

// A new language each day. Difficulty steps up once every language has had a turn.
export const dailyTopic = (date) => {
  const day = Date.parse(date) / DAY_MS;
  const round = Math.floor(day / POPULAR_LANGUAGES.length);
  return {
    language: POPULAR_LANGUAGES[day % POPULAR_LANGUAGES.length],
    difficulty: DIFFICULTIES[round % DIFFICULTIES.length],
  };
};
