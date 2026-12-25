import axios from 'axios';

export const fetchQuiz = async (limit, category, difficulty, type) => {
    const queryParams = {
        category: category,
        limit: limit,
        quizType: type,
    };

    try {
        const response = await axios.get('/api/quiz', {
            params: queryParams,
        });
        return response.data;
    } catch (error) {
        console.error(error);
    }
};
