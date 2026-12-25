import React from 'react';
import { Link } from 'react-router';
import { useGameContext } from '@/contexts/GameContext';
import { useFocusOnMount } from '@/hooks/useFocusOnMount';
import Confetti from '@/components/Confetti';

const BUTTON = 'btn w-max px-8 border-[2px] border-white';

const getVerdict = (share) => {
  if (share === 1) return 'Flawless!';
  if (share >= 0.7) return 'Nice work!';
  if (share >= 0.4) return 'Not bad!';
  return 'Keep practicing!';
};

const GameOver = () => {
  const { isDaily, language, questionCount, restart, score } = useGameContext();
  const title = useFocusOnMount();

  return (
    <div className='container flex justify-center items-center pt-8 md:pt-16'>
      <div className='start-panel text-center flex-col-1 items-center'>
        {isDaily ? (
          <>
            <h1 ref={title} tabIndex={-1} className='h2'>{score ? 'You got it!' : 'Not today'}</h1>
            <p className='text-white'>New question tomorrow</p>
            <Link className={BUTTON} to={`/quiz/${language.slug}`}>Practice {language.label}</Link>
          </>
        ) : (
          <>
            <h1 ref={title} tabIndex={-1} className='h2'>Game Over</h1>
            <h2 className='h3'>Score</h2>
            <p className='h2 pop'>{score}/{questionCount}</p>
            <p className='text-white font-medium'>{getVerdict(score / questionCount)}</p>
            {score / questionCount >= 0.7 && <Confetti />}
            <button className={BUTTON} onClick={restart}>Play again</button>
          </>
        )}
        <Link className={BUTTON} to='/'>Home</Link>
      </div>
    </div>
  );
};

export default GameOver;
