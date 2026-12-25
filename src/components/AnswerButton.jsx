import React from 'react';
import { useGameContext } from '@/contexts/GameContext';
import CodeText from '@/components/CodeText';

const AnswerButton = ({ text, index }) => {
  const { answer, question, response } = useGameContext();
  const isCorrect = response && index === question.correctIndex;
  const isMissed = response && index === response.choice && !isCorrect;

  const getStateClass = () => {
    if (!response) return 'answer-in';
    if (isCorrect) return 'disabled correct';
    return isMissed ? 'disabled missed' : 'disabled';
  };

  return (
    <button
      className={`w-full btn px-4 flex gap-4 justify-center items-center transition-all-300 ${question.language} ${getStateClass()}`}
      style={{ '--index': index }}
      onClick={() => answer(index)}
      disabled={Boolean(response)}
    >
      <p className='font-[500]'>{'ABCD'[index]}:</p>
      <p className='font-jetbrains min-w-0 break-words whitespace-pre-wrap'><CodeText text={text} /></p>
      {(isCorrect || isMissed) && <span className='pop' aria-hidden='true'>{isCorrect ? '✓' : '✗'}</span>}
    </button>
  );
};

export default AnswerButton;
