import React, { createContext, useContext, useEffect, useReducer, useState } from 'react';
import { findLanguage } from '../../shared/languages.js';
import { fetchDaily, fetchQuiz } from '@/lib/api';
import { gameReducer, getScore, getStreak, initialGame } from '@/lib/game';
import { addRecentId, getDailyResult, getRecentIds, saveDailyResult } from '@/lib/storage';

const GameContext = createContext();

// Holds one quiz. Leave out slug for the question of the day.
// Render it with a key per quiz so nothing carries over from the last one.
export const GameProvider = ({ slug, children }) => {
  const isDaily = !slug;
  const [game, dispatch] = useReducer(gameReducer, initialGame);
  const [dailyDate, setDailyDate] = useState(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    // Set when the player leaves or restarts, so a late response is ignored
    let ignore = false;

    const load = async () => {
      try {
        if (!isDaily) {
          const questions = await fetchQuiz(slug, getRecentIds(slug));
          if (!ignore) dispatch({ type: 'loaded', questions });
          return;
        }

        const { date, question } = await fetchDaily();
        if (ignore) return;
        setDailyDate(date);
        const result = getDailyResult(date);
        dispatch(result
          ? { type: 'alreadyPlayed', questions: [question], isCorrect: result.isCorrect }
          : { type: 'loaded', questions: [question] });
      } catch (error) {
        console.error(error);
        if (!ignore) dispatch({ type: 'failed' });
      }
    };
    load();

    return () => {
      ignore = true;
    };
  }, [slug, isDaily, attempt]);

  const question = game.questions[game.index];
  const response = game.responses[game.index];

  const answer = (choice) => {
    if (game.phase !== 'question') return;
    dispatch({ type: 'answer', choice });
    addRecentId(question.language, question.id);
    if (isDaily) saveDailyResult(dailyDate, choice === question.correctIndex);
  };

  const value = {
    phase: game.phase,
    isDaily,
    language: findLanguage(slug ?? question?.language),
    question,
    questionNumber: game.index + 1,
    questionCount: game.questions.length,
    response,
    responses: game.responses,
    score: getScore(game),
    streak: getStreak(game),
    answer,
    next: () => dispatch({ type: 'next' }),
    restart: () => {
      dispatch({ type: 'load' });
      setAttempt((count) => count + 1);
    },
  };

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
};

export const useGameContext = () => {
  const context = useContext(GameContext);
  if (!context) {
    throw new Error('useGameContext must be used within a GameProvider');
  }
  return context;
};
