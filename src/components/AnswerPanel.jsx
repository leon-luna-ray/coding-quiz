import React from 'react';
import AnswerButton from '@/components/AnswerButton';
import { useGameContext } from '@/contexts/GameContext';
import IconNext from '@/components/icons/IconNext';

const AnswerPanel = () => {
  const { question, questionNumber, questionCount, response, next } = useGameContext();
  const isLast = questionNumber === questionCount;

  return (
    <div className="flex flex-col gap-[2rem] md:gap-[4rem]">
      <div className='grid md:grid-cols-2 gap-4'>
        {question.answers.map((text, index) => (
          <AnswerButton key={`${question.id}-${index}`} text={text} index={index} />
        ))}
      </div>
      <div className={`flex justify-center items-center transition-all-300 ${response ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
        <button
          className='btn border-[2px] border-white px-[1rem] flex gap-[0.5rem] items-center w-max'
          onClick={next}
          disabled={!response}
          aria-label={isLast ? 'See result' : 'Next question'}
        >
          <p>{isLast ? 'Finish' : 'Next'}</p>
          <IconNext />
        </button>
      </div>
    </div>
  );
};

export default AnswerPanel;
