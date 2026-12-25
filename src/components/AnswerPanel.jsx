import React, { useEffect, useRef } from 'react';
import AnswerButton from '@/components/AnswerButton';
import { useGameContext } from '@/contexts/GameContext';
import IconNext from '@/components/icons/IconNext';

const AnswerPanel = () => {
  const { question, questionNumber, questionCount, response, next } = useGameContext();
  const isLast = questionNumber === questionCount;
  const nextButton = useRef(null);

  // The answers are disabled now. Scrolling here would push the result off small screens.
  useEffect(() => {
    if (response) nextButton.current?.focus({ preventScroll: true });
  }, [response]);

  return (
    <div className="flex flex-col gap-[2rem] md:gap-[4rem]">
      <div className='grid md:grid-cols-2 gap-4'>
        {question.answers.map((text, index) => (
          <AnswerButton key={`${question.id}-${index}`} text={text} index={index} />
        ))}
      </div>
      <div className={`flex justify-center items-center transition-all-300 ${response ? 'opacity-100' : 'opacity-0 translate-y-4 pointer-events-none'}`}>
        <button
          ref={nextButton}
          className='btn border-[2px] border-white px-[1rem] flex gap-[0.5rem] items-center w-max'
          onClick={next}
          disabled={!response}
        >
          <p>{isLast ? 'Finish' : 'Next'}</p>
          <IconNext />
        </button>
      </div>
    </div>
  );
};

export default AnswerPanel;
