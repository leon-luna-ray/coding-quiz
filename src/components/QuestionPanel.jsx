import React from 'react';
import { useGameContext } from '@/contexts/GameContext';
import CodeText from '@/components/CodeText';
import Timer from '@/components/Timer';

const getResultText = ({ choice, isCorrect }) => {
  if (choice === null) return 'Time\'s up!';
  return isCorrect ? 'Correct!' : 'Incorrect';
};

const QuestionPanel = () => {
  const { question, questionNumber, questionCount, response, answer } = useGameContext();

  return (
    <div className='flex-col-1'>
      <p className='label-text text-white/70'>
        {questionCount > 1 && `${questionNumber} of ${questionCount} · `}{question.difficulty}
      </p>
      <div className='question-text'><CodeText text={question.question} /></div>
      {question.code && <pre className='code-block'><code>{question.code}</code></pre>}
      {response ? (
        <div className="flex justify-center items-center">
          <p className='h2'>{getResultText(response)}</p>
        </div>
      ) : (
        <Timer key={question.id} onTimeout={() => answer(null)} />
      )}
    </div>
  );
};

export default QuestionPanel;
