import React from 'react';
import { useGameContext } from '@/contexts/GameContext';
import CodeText from '@/components/CodeText';

const AnswerButton = ({ text, index }) => {
  const { answer, question, response } = useGameContext();
  const isCorrect = response && index === question.correctIndex;

  return (
    <button
      className={`w-full btn px-4 flex gap-4 justify-center items-center transition-all-300 ${question.language} ${response ? 'disabled' : ''} ${isCorrect ? 'correct' : ''}`}
      onClick={() => answer(index)}
      disabled={Boolean(response)}
    >
      <p className='font-[500]'>{'ABCD'[index]}:</p>
      <p className='font-jetbrains min-w-0 break-words whitespace-pre-wrap'><CodeText text={text} /></p>
    </button>
  );
};

export default AnswerButton;
