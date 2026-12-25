import React from 'react';
import { Navigate, useParams } from 'react-router';
import { findLanguage } from '../../shared/languages.js';
import { usePageTitle } from '@/hooks/usePageTitle';
import { GameProvider, useGameContext } from '@/contexts/GameContext';
import LoadingScreen from '@/views/LoadingScreen';
import AnswerPanel from '@/components/AnswerPanel';
import GameOver from '@/components/GameOver';
import Header from '@/components/Header';
import LoadError from '@/components/LoadError';
import QuestionPanel from '@/components/QuestionPanel';

const GameContent = () => {
  const { phase, question } = useGameContext();

  if (phase === 'loading') return <LoadingScreen />;
  if (phase === 'error') return <LoadError />;
  if (phase === 'finished') return <GameOver />;

  return (
    <div className="container flex-col-2 pt-[1.25rem] md:pt-[3rem]">
      <QuestionPanel key={question.id} />
      <AnswerPanel />
    </div>
  );
};

const Game = () => {
  const { slug } = useParams();
  const language = findLanguage(slug);
  usePageTitle(`${language ? `${language.label} quiz` : 'Question of the Day'} | QuizCode!`);

  if (slug && !language) return <Navigate to="/" replace />;

  return (
    <GameProvider key={slug ?? 'daily'} slug={slug}>
      <Header />
      <main className="w-full">
        <GameContent />
      </main>
    </GameProvider>
  );
};

export default Game;
