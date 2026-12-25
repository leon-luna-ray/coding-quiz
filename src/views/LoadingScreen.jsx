import React from 'react';
import { useGameContext } from '@/contexts/GameContext';
import { LANGUAGE_ICONS } from '@/lib/languageIcons';

const LoadingScreen = () => {
  const { language } = useGameContext();
  const icon = LANGUAGE_ICONS[language?.slug] || '❓';

  // pointer-events-none keeps the header's home link clickable underneath
  return (
    <div className='mx-auto flex justify-center items-center h-screen w-screen top-0 left-0 fixed flex-col-4 pointer-events-none'>
      <div className="flex justify-center w-full motion-safe:animate-pulse">
        <span
          style={{ fontSize: '4rem', fontFamily: 'inherit' }}
          className="language-icon text-white"
          aria-hidden="true"
        >
          {icon}
        </span>
      </div>
      <h1 className='h3 uppercase'>Loading</h1>
    </div>
  );
};

export default LoadingScreen;
