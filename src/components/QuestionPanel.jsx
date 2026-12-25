import DOMPurify from 'dompurify';
import React, { useState } from 'react';
import { useGameContext } from '@/contexts/GameContext';

import Timer from '@/components/Timer';

const QuestionPanel = () => {
  const { currentQuestion, isCorrectResponse, isTimeout } = useGameContext();

  const sanitizedQuestion = DOMPurify.sanitize(currentQuestion.question);



  const resultText = isTimeout ? 'Time\'s up!' : isCorrectResponse ? 'Correct!' : 'Incorrect';

  return (
    <div>
      <div className='question-text' dangerouslySetInnerHTML={{ __html: sanitizedQuestion }} />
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
