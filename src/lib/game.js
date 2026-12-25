// Phases: loading -> question <-> answered -> finished, or loading -> error
export const initialGame = { phase: 'loading', questions: [], index: 0, responses: [] };

export const gameReducer = (state, action) => {
  switch (action.type) {
    case 'load':
      return initialGame;

    case 'loaded':
      return { ...initialGame, phase: 'question', questions: action.questions };

    // The daily question was already answered in this browser
    case 'alreadyPlayed':
      return {
        phase: 'finished',
        questions: action.questions,
        index: 0,
        responses: [{ choice: null, isCorrect: action.isCorrect }],
      };

    case 'failed':
      return { ...initialGame, phase: 'error' };

    // choice is an answer index, or null when time runs out
    case 'answer': {
      if (state.phase !== 'question') return state;
      const isCorrect = action.choice === state.questions[state.index].correctIndex;
      return {
        ...state,
        phase: 'answered',
        responses: [...state.responses, { choice: action.choice, isCorrect }],
      };
    }

    case 'next':
      if (state.phase !== 'answered') return state;
      return state.index + 1 < state.questions.length
        ? { ...state, phase: 'question', index: state.index + 1 }
        : { ...state, phase: 'finished' };

    default:
      return state;
  }
};

// Correct answers in a row, up to the latest one
export const getStreak = ({ responses }) =>
  responses.length - 1 - responses.findLastIndex(({ isCorrect }) => !isCorrect);

export const getScore = ({ responses }) => responses.filter(({ isCorrect }) => isCorrect).length;
