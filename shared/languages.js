export const LANGUAGES = [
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

export const DIFFICULTIES = ['easy', 'medium', 'hard'];

export const findLanguage = (slug) => LANGUAGES.find((language) => language.slug === slug);
