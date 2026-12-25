import { describe, expect, it } from 'vitest';
import { gameReducer, getScore, getStreak, initialGame } from '../src/lib/game.js';

const questions = [{ id: 1, correctIndex: 2 }, { id: 2, correctIndex: 0 }];
const play = (...actions) => actions.reduce(gameReducer, initialGame);
const loaded = { type: 'loaded', questions };
const answer = (choice) => ({ type: 'answer', choice });
const next = { type: 'next' };

describe('gameReducer', () => {
  it('ignores a timeout that arrives after an answer', () => {
    const game = play(loaded, answer(2), answer(null));
    expect(game.responses).toEqual([{ choice: 2, isCorrect: true }]);

    const following = gameReducer(game, next);
    expect(following).toMatchObject({ phase: 'question', index: 1 });
    expect(following.responses[1]).toBeUndefined();
  });

  it('counts running out of time as wrong', () => {
    expect(play(loaded, answer(null)).responses).toEqual([{ choice: null, isCorrect: false }]);
  });

  it('does not skip a question on a double click', () => {
    expect(play(loaded, answer(0), next, next)).toMatchObject({ phase: 'question', index: 1 });
  });

  it('finishes after the last question with the right score', () => {
    const game = play(loaded, answer(2), next, answer(1), next);
    expect(game.phase).toBe('finished');
    expect(getScore(game)).toBe(1);
  });

  it('starts clean when a new quiz loads', () => {
    expect(play(loaded, answer(2), loaded)).toMatchObject({ phase: 'question', index: 0, responses: [] });
  });
});

describe('getStreak', () => {
  const withResults = (...results) => ({ responses: results.map((isCorrect) => ({ isCorrect })) });

  it('counts correct answers since the last miss', () => {
    expect(getStreak(withResults())).toBe(0);
    expect(getStreak(withResults(true, true))).toBe(2);
    expect(getStreak(withResults(true, false, true))).toBe(1);
    expect(getStreak(withResults(true, false))).toBe(0);
  });
});
