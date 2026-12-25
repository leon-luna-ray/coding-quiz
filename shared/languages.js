// Shown as buttons on the home page. The question of the day rotates through these.
export const POPULAR_LANGUAGES = [
  { slug: 'c', label: 'C' },
  { slug: 'csharp', label: 'C#' },
  { slug: 'cpp', label: 'C++' },
  { slug: 'css', label: 'CSS' },
  { slug: 'elixir', label: 'Elixir' },
  { slug: 'go', label: 'Go' },
  { slug: 'html', label: 'HTML' },
  { slug: 'java', label: 'Java' },
  { slug: 'javascript', label: 'JavaScript' },
  { slug: 'php', label: 'PHP' },
  { slug: 'python', label: 'Python' },
  { slug: 'rust', label: 'Rust' },
  { slug: 'sql', label: 'SQL' },
  { slug: 'swift', label: 'Swift' },
  { slug: 'typescript', label: 'TypeScript' },
];

// Shown in the home page dropdown. topic is what Gemini is told, when the label alone is vague.
export const NEW_LANGUAGES = [
  { slug: 'gleam', label: 'Gleam' },
  { slug: 'nim', label: 'Nim' },
  { slug: 'odin', label: 'Odin' },
  { slug: 'zig', label: 'Zig' },
];

export const VINTAGE_LANGUAGES = [
  { slug: 'assembly', label: 'Assembly', topic: 'x86-64 assembly (Intel syntax)' },
  { slug: 'basic', label: 'BASIC', topic: 'classic QBasic/GW-BASIC' },
  { slug: 'cobol', label: 'COBOL' },
  { slug: 'common-lisp', label: 'Common Lisp' },
  { slug: 'fortran', label: 'Fortran', topic: 'modern free-form Fortran (Fortran 90 and later)' },
  { slug: 'pascal', label: 'Pascal' },
];

export const ESOTERIC_LANGUAGES = [
  { slug: 'brainfuck', label: 'Brainfuck' },
  { slug: 'emojicode', label: 'Emojicode' },
  { slug: 'holyc', label: 'HolyC', topic: 'HolyC (the TempleOS language)' },
  { slug: 'jsfuck', label: 'JSFuck' },
  { slug: 'lolcode', label: 'LOLCODE', topic: 'LOLCODE (specification 1.2)' },
  { slug: 'shakespeare', label: 'Shakespeare', topic: 'the Shakespeare Programming Language' },
];

export const LANGUAGES = [
  ...POPULAR_LANGUAGES,
  ...NEW_LANGUAGES,
  ...VINTAGE_LANGUAGES,
  ...ESOTERIC_LANGUAGES,
];

export const DIFFICULTIES = ['easy', 'medium', 'hard'];

export const findLanguage = (slug) => LANGUAGES.find((language) => language.slug === slug);
