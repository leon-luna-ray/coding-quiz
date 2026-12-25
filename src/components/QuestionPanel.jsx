import React from 'react';
import { useGameContext } from '@/contexts/GameContext';
import { useFocusOnMount } from '@/hooks/useFocusOnMount';
import CodeText from '@/components/CodeText';
import Confetti from '@/components/Confetti';
import ProgressBar from '@/components/ProgressBar';
import Timer from '@/components/Timer';

const getResultText = ({ choice, isCorrect }) => {
  if (choice === null) return 'Time\'s up!';
  return isCorrect ? 'Correct!' : 'Incorrect';
};

const QuestionPanel = () => {
  const { question, questionNumber, questionCount, response, answer, streak } = useGameContext();
  const title = useFocusOnMount();

  return (
    <div className='flex-col-1'>
      <ProgressBar />
      <p className='label-text text-white/70'>
        {questionCount > 1 && `${questionNumber} of ${questionCount} · `}{question.difficulty}
      </p>
      <h1 ref={title} tabIndex={-1} className='question-text question-in'><CodeText text={question.question} /></h1>
      {question.code && <pre className='code-block question-in' tabIndex={0} role='region' aria-label='Code'><code>{question.code}</code></pre>}
      <div className='min-h-[7rem] flex flex-col justify-center'>
        <div role='status' className='contents'>
          {response && (
            <div className="flex flex-col justify-center items-center text-white">
              <p className={`h2 ${response.isCorrect ? 'pop' : 'shake'}`}>{getResultText(response)}</p>
              {streak > 1 && <p className='pop font-medium'><span aria-hidden='true'>🔥 </span>{streak} in a row!</p>}
              {!response.isCorrect && (
                <p className='sr-only'>The answer is {'ABCD'[question.correctIndex]}: <CodeText text={question.answers[question.correctIndex]} /></p>
              )}
            </div>
          )}
        </div>
        {!response && <Timer onTimeout={() => answer(null)} />}
      </div>
      {response?.isCorrect && <Confetti />}
    </div>
  );
};

export default QuestionPanel;
