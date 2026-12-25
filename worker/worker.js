import { sampleResponse } from "./utls/sample";

const MAX_QUESTIONS = 10;
const DIFFICULTIES = ['', 'easy', 'medium', 'hard'];

// Lowercase quiz names, as sent by the client (see formatQuizName in GameContext.jsx)
const QUIZ_TYPES = new Set([
  'assembly', 'basic', 'brainfuck', 'c', 'c#', 'c++', 'clojure', 'cobol',
  'common-lisp', 'csh', 'css', 'elixir', 'elm', 'emojicode', 'erlang', 'false',
  'fortran', 'fsharp', 'go', 'haskell', 'holyc', 'html', 'java', 'javascript',
  'jsfuck', 'objective-c', 'omgrofl', 'pascal', 'php', 'python', 'rust',
  'shakespeare', 'sql', 'swift', 'typescript',
]);

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    if (url.pathname !== '/api/quiz') {
      return new Response('Not found', { status: 404 });
    }

    if (request.method !== 'GET') {
      return new Response('Expected GET request', {
        status: 405,
        headers: { Allow: 'GET' },
      });
    }

    // Parse query parameters
    const limit = Number(url.searchParams.get('limit') || MAX_QUESTIONS);
    const difficulty = url.searchParams.get('difficulty') || '';
    const quizType = url.searchParams.get('quizType') || null;
    const mock = false;

    if (mock) {
      return Response.json(sampleResponse);
    }

    if (!quizType) {
      return new Response('Quiz type is required', { status: 400 });
    }

    if (!QUIZ_TYPES.has(quizType.toLowerCase())) {
      return new Response('Unsupported quiz type', { status: 400 });
    }

    if (!Number.isInteger(limit) || limit < 1 || limit > MAX_QUESTIONS) {
      return new Response(`Limit must be between 1 and ${MAX_QUESTIONS}`, { status: 400 });
    }

    if (!DIFFICULTIES.includes(difficulty)) {
      return new Response('Unsupported difficulty', { status: 400 });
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

    const geminiApiKey = env.GOOGLE_GEMINI_API_KEY;

    if (!geminiApiKey) {
      return new Response('API key not configured', {
        status: 500,
      });
    }

    const prompt = `
        Generate ${limit} coding quiz questions with the following criteria:
        - Language: ${quizType}
        - Difficulty: ${difficulty}

        Provide the output as a valid JSON array of objects. Do not include any text outside of the JSON array. Each object in the array should have the following structure:
        {
            "question": "The question text",
            "answers": {
                "answer_a": "Answer A",
                "answer_b": "Answer B",
                "answer_c": "Answer C",
                "answer_d": "Answer D"
            },
            "multiple_correct_answers": "false",
            "correct_answers": {
                "answer_a": "true",
                "answer_b": "false",
                "answer_c": "false",
                "answer_d": "false"
            }
        }
    `;

    const geminiUrl = `https://generativelanguage.googleapis.com/v1/models/gemini-2.5-flash:generateContent?key=${geminiApiKey}`;

    try {
      const geminiResponse = await fetch(geminiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
        }),
      });

      if (!geminiResponse.ok) {
        const errorText = await geminiResponse.text();
        console.error("Gemini API Error:", errorText);
        return new Response(`Gemini API Error: ${errorText}`, {
          status: geminiResponse.status,
        });
      }

      const geminiData = await geminiResponse.json();
      const text = geminiData.candidates[0].content.parts[0].text;
      const jsonText = text.replace(/```json/g, '').replace(/```/g, '').trim();

      return new Response(jsonText, {
        headers: { 'Content-Type': 'application/json' },
      });

    } catch (error) {
      console.error("Worker Error:", error);
      return new Response('An internal error occurred', {
        status: 500,
      });
    }
  },
};
