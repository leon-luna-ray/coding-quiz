import axios from 'axios';

const api = axios.create({ baseURL: '/api', timeout: 15_000 });

export const fetchDaily = async () => (await api.get('/daily')).data;

export const fetchQuiz = async (language, recentIds) => {
  const { data } = await api.get('/quiz', { params: { language, exclude: recentIds.join(',') } });
  return data.questions;
};
