import React from 'react';
import { useGameContext } from '@/contexts/GameContext';

const LoadError = () => {
  const { restart } = useGameContext();

  return (
    <div className='container text-center flex-col-1 items-center pt-8 md:pt-16' role='alert'>
      <h1 className='h3 !leading-[120%]'>Couldn't load quiz</h1>
      <button className='btn w-max px-8 border-[2px] border-white' onClick={restart}>Try again</button>
    </div>
  );
};

export default LoadError;
