import { findLanguage } from '../shared/languages.js';
import { createDailyQuestion, getDailyQuestion, getPracticeQuiz } from './quiz.js';

const MAX_RECENT = 50;
const LAST_DAILY_RUN_HOUR = 6; // UTC. Keep in step with the cron in wrangler.jsonc

const parseIds = (value) =>
  (value ?? '').split(',').map(Number).filter((id) => Number.isInteger(id) && id > 0).slice(0, MAX_RECENT);

const handleApi = async (url, env) => {
  if (url.pathname === '/api/daily') {
    const daily = await getDailyQuestion(env.DB);
    return daily ? Response.json(daily) : new Response('No question yet', { status: 404 });
  }

  const language = findLanguage(url.searchParams.get('language'));
  if (!language) return new Response('Unsupported language', { status: 400 });

  const questions = await getPracticeQuiz(env.DB, language.slug, parseIds(url.searchParams.get('exclude')));
  return questions.length ? Response.json({ questions }) : new Response('No questions yet', { status: 404 });
};

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname !== '/api/quiz' && url.pathname !== '/api/daily') {
      return new Response('Not found', { status: 404 });
    }

    if (request.method !== 'GET') {
      return new Response('Expected GET request', {
        status: 405,
        headers: { Allow: 'GET' },
      });
    }

    const { success } = await env.QUIZ_RATE_LIMITER.limit({
      key: request.headers.get('CF-Connecting-IP') || 'unknown',
    });
    if (!success) {
      return new Response('Too many requests, try again in a minute', {
        status: 429,
        headers: { 'Retry-After': '60' },
      });
    }

    try {
      return await handleApi(url, env);
    } catch (error) {
      console.error('Worker Error:', error);
      return new Response('An internal error occurred', { status: 500 });
    }
  },

  async scheduled(controller, env) {
    const now = new Date(controller.scheduledTime);
    const result = await createDailyQuestion({
      db: env.DB,
      apiKey: env.GOOGLE_GEMINI_API_KEY,
      now,
      isLastRun: now.getUTCHours() === LAST_DAILY_RUN_HOUR,
    });
    console.log('Daily question:', result);
  },
};
