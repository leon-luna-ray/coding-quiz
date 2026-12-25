// Per-browser history. Storage can be blocked or full, and the game should still work without it.
const MAX_RECENT = 50;

const read = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
};

const write = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Not saved
  }
};

// The language last picked on the home page
export const getLastLanguage = () => read('language', null);

export const saveLastLanguage = (slug) => write('language', slug);

// Newest first
export const getRecentIds = (language) => read(`recent:${language}`, []);

export const addRecentId = (language, id) => {
  const others = getRecentIds(language).filter((recentId) => recentId !== id);
  write(`recent:${language}`, [id, ...others].slice(0, MAX_RECENT));
};

export const getDailyResult = (date) => {
  const result = read('daily', null);
  return result?.date === date ? result : null;
};

export const saveDailyResult = (date, isCorrect) => write('daily', { date, isCorrect });
