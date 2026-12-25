import React from 'react';
import { Link } from 'react-router';
import { useGameContext } from '@/contexts/GameContext';

const BUTTON = 'btn w-max px-8 border-[2px] border-white';

const GameOver = () => {
  const { isDaily, language, questionCount, restart, score } = useGameContext();

  return (
    <div className='container flex justify-center items-center pt-8 md:pt-16'>
      <div className='start-panel text-center flex-col-1 items-center'>
        {isDaily ? (
          <>
            <h1 className='h2'>{score ? 'You got it!' : 'Not today'}</h1>
            <p className='text-white'>New question tomorrow</p>
            <Link className={BUTTON} to={`/quiz/${language.slug}`}>Practice {language.label}</Link>
          </>
        ) : (
          <>
            <h1 className='h2'>Game Over</h1>
            <h2 className='h3'>Score</h2>
            <p className='h2'>{score}/{questionCount}</p>
            <button className={BUTTON} onClick={restart}>Play again</button>
          </>
        )}
        <Link className={BUTTON} to='/'>Home</Link>
      </div>
    </div>
  );
};

export default GameOver;
