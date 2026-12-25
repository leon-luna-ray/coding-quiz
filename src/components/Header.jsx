import React from 'react';
import { Link } from 'react-router';
import { useGameContext } from '@/contexts/GameContext';

const Header = () => {
  const { isDaily, language, score } = useGameContext();

  return (
    <header>
      <div className="container flex items-center justify-between gap-4 py-[1rem] text-[1.5rem] md:text-[2rem] text-white font-syne">
        <Link to='/' className="hover:no-underline flex gap-[0.5rem] items-center">
          <p>QuizCode!</p>
        </Link>
        <p className='text-[0.875rem] md:text-[1.5rem] whitespace-nowrap tracking-[0.5px]'>
          {isDaily ?
            ['Daily', language?.label].filter(Boolean).join(' | ') :
            <>{language.label} | Score <span key={score} className={score ? 'pop inline-block' : ''}>{score}</span></>
          }
        </p>
      </div>
    </header>
  );
};

export default Header;
