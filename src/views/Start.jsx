import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { findLanguage } from '../../shared/languages.js';
import { fetchDaily } from '@/lib/api';
import { getDailyResult, getLastLanguage, saveLastLanguage } from '@/lib/storage';
import { usePageTitle } from '@/hooks/usePageTitle';
import LanguageSelect from '@/components/LanguageSelect';

const DEFAULT_LANGUAGE = 'javascript';

const DailyLink = () => {
  const [daily, setDaily] = useState(null);

  useEffect(() => {
    let ignore = false;
    // Without a response the link still works, it just doesn't name the language
    fetchDaily().then((data) => !ignore && setDaily(data)).catch(console.error);
    return () => {
      ignore = true;
    };
  }, []);

  const language = findLanguage(daily?.question.language);
  const result = daily && getDailyResult(daily.date);

  return (
    <Link className='btn daily border-[2px] border-white flex flex-col' to='/daily'>
      <span>Question of the Day</span>
      <span className='text-[1rem] min-h-[1.5rem]'>
        {language?.label}
        {result && (result.isCorrect ? ' · ✓ Correct' : ' · ✗ Missed')}
      </span>
    </Link>
  );
};

const PracticePicker = () => {
  const navigate = useNavigate();
  const [slug, setSlug] = useState(() => findLanguage(getLastLanguage())?.slug ?? DEFAULT_LANGUAGE);

  const handleChange = (newSlug) => {
    setSlug(newSlug);
    saveLastLanguage(newSlug);
  };

  return (
    <>
      <h2 id='practice-label' className='label-text !leading-[300%] text-center'>Or practice a language</h2>
      <div className='flex gap-4'>
        <LanguageSelect value={slug} onChange={handleChange} labelledBy='practice-label' />
        <button className='btn px-6 border-[2px] border-white' onClick={() => navigate(`/quiz/${slug}`)}>Start</button>
      </div>
    </>
  );
};

const Start = () => {
  usePageTitle('QuizCode! | Coding quizzes in 31 languages');

  return (
    <main className='flex justify-center items-center min-h-[calc(100vh-126px)] max-w-[500px] mx-auto'>
      <div className='flex flex-col gap-y-[1rem] items-center justify-center border h-max p-[1rem] md:py-8 w-full'>
        <div>
          <h1 className='h3'>QuizCode!</h1>
        </div>
        <div className="flex flex-col w-full">
          <DailyLink />
          <PracticePicker />
        </div>
      </div>
    </main>
  );
};

export default Start;
