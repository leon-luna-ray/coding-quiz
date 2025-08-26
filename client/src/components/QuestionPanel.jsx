import React, { useState } from 'react';
import { useGameContext } from '@/contexts/GameContext';

import Timer from '@/components/Timer';

const QuestionPanel = () => {
  const { currentQuestion, isCorrectResponse, isTimeout } = useGameContext();

  const resultText = isTimeout ? 'Time\'s up!' : isCorrectResponse ? 'Correct!' : 'Incorrect';

  return (
    <div>
      <p className='leading-[130%] !font-space text-[2rem] text-white tracking-[0.4px] font-[500] min-h-[100px]'>{currentQuestion.question}</p>
      {
        isCorrectResponse === null ? (

          <Timer />
        ) : (

          <div className="flex justify-center items-center ">
            <p className={`${isCorrectResponse === null ? 'opacity-0' : 'opacity-100'} h2 transition-all-300`}>{resultText}</p>
          </div>
        )
      }
    </div>
  );
};

export default QuestionPanel;
