CREATE TABLE questions (
  id INTEGER PRIMARY KEY,
  language TEXT NOT NULL,
  difficulty TEXT NOT NULL CHECK (difficulty IN ('easy', 'medium', 'hard')),
  question TEXT NOT NULL,
  code TEXT,
  answers TEXT NOT NULL, -- JSON array of 4 strings
  correct_index INTEGER NOT NULL CHECK (correct_index BETWEEN 0 AND 3),
  question_key TEXT NOT NULL, -- normalized text, blocks exact duplicates
  daily_date TEXT UNIQUE, -- YYYY-MM-DD (Pacific) if it was a question of the day
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (language, question_key)
);

CREATE INDEX questions_by_language ON questions (language, difficulty);
