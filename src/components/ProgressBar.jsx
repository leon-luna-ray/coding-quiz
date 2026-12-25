import React from 'react';
import { useGameContext } from '@/contexts/GameContext';

// Decorative: the question number and score are also shown as text
const ProgressBar = () => {
  const { question, questionCount, questionNumber, responses } = useGameContext();
  if (questionCount < 2) return null;

  const getState = (index) => {
    if (responses[index]) return responses[index].isCorrect ? 'right' : 'missed';
    return index === questionNumber - 1 ? 'current' : '';
  };

  return (
    <div className={`flex gap-1.5 ${question.language}`} style={{ '--language': `var(--color-${question.language})` }} aria-hidden='true'>
      {Array.from({ length: questionCount }, (_, index) => (
        <span key={index} className={`progress-step ${getState(index)}`} />
      ))}
    </div>
  );
};

export default ProgressBar;
