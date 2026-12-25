import React, { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { LANGUAGES, findLanguage } from '../../shared/languages.js';
import { fetchDaily } from '@/lib/api';
import { getDailyResult } from '@/lib/storage';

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

const Start = () => {
  return (
    <main className='flex justify-center items-center min-h-[calc(100vh-126px)] max-w-[500px] mx-auto'>
      <div className='flex flex-col gap-y-[1rem] items-center justify-center border h-max p-[1rem] md:py-8 w-full'>
        <div>
          <h1 className='h3'>CodingQuiz!</h1>
        </div>
        <div className="flex flex-col w-full">
          <DailyLink />
          <h2 className='label-text !leading-[300%] text-center'>Or practice a language</h2>
          <div className='w-full grid grid-cols-3 gap-4'>
            {LANGUAGES.map(({ slug, label }) => (
              <Link key={slug} className={`btn !text-[1.1rem] sm:!text-[1.5rem] ${slug}`} to={`/quiz/${slug}`}>{label}</Link>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
};

export default Start;
