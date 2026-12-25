import { afterEach, describe, expect, it, vi } from 'vitest';
import { generateQuestions, isValidQuestion, questionKey, shuffleAnswers } from '../worker/generate.js';

const valid = { difficulty: 'easy', question: 'Q?', code: null, answers: ['a', 'b', 'c', 'd'], correct_index: 1 };

describe('isValidQuestion', () => {
  it('accepts a good question', () => expect(isValidQuestion(valid)).toBe(true));
  it.each([
    ['duplicate answers', { answers: ['a', 'a ', 'c', 'd'] }],
    ['missing answers', { answers: ['a', 'b'] }],
    ['index out of range', { correct_index: 4 }],
    ['unknown difficulty', { difficulty: 'expert' }],
    ['empty question', { question: ' ' }],
  ])('rejects %s', (_, change) => expect(isValidQuestion({ ...valid, ...change })).toBe(false));
});

it('keeps the right answer when shuffling', () => {
  for (let i = 0; i < 50; i++) {
    const shuffled = shuffleAnswers(valid);
    expect(shuffled.answers[shuffled.correct_index]).toBe('b');
  }
});

it('treats the same wording with different code as a different question', () => {
  expect(questionKey({ question: 'Prints  what?', code: 'a' })).toBe(questionKey({ question: 'prints what?', code: 'a' }));
  expect(questionKey({ question: 'Prints what?', code: 'a' })).not.toBe(questionKey({ question: 'Prints what?', code: 'b' }));
});

describe('generateQuestions', () => {
  afterEach(() => vi.unstubAllGlobals());
  const reply = (value) => Response.json({ candidates: [{ content: { parts: [{ text: JSON.stringify(value) }] } }] });

  it('drops questions the second check disagrees with', async () => {
    vi.stubGlobal('fetch', vi.fn()
      .mockResolvedValueOnce(reply([valid, { ...valid, question: 'Bad?' }]))
      .mockImplementationOnce(async (_, { body }) => {
        const prompt = JSON.parse(body).contents[0].parts[0].text;
        const [good] = JSON.parse(prompt.slice(prompt.indexOf('[\n')));
        return reply([{ number: 0, correct_index: good.answers.indexOf('b') }, { number: 1, correct_index: -1 }]);
      }));
    const questions = await generateQuestions({ apiKey: 'k', language: 'C', counts: { easy: 2 } });
    expect(questions.map((q) => q.question)).toEqual(['Q?']);
  });

  it('throws when Gemini is unavailable', async () => {
    vi.stubGlobal('fetch', async () => new Response('busy', { status: 503 }));
    await expect(generateQuestions({ apiKey: 'k', language: 'C', counts: { easy: 1 } })).rejects.toThrow('503');
  });
});
