import React, { createContext, useContext, useEffect, useState, useMemo, useRef } from 'react';
import { useLocation } from 'react-router';
import { fetchQuiz } from '@/lib/api';

const GameContext = createContext();

const formatQuizName = (slug) => {
    const specialCases = {
        'cpp': 'C++',
        'csharp': 'C#',
        'javascript': 'JavaScript',
        'typescript': 'TypeScript'
    };

    return specialCases[slug] || slug.charAt(0).toUpperCase() + slug.slice(1);
};

export const GameProvider = ({ children }) => {
    const location = useLocation();

    // State
    const timerInterval = useRef(null);

    const [score, setScore] = useState(0);
    const [loading, setLoading] = useState(true);
    const [questions, setQuestions] = useState(null);
    const [questionIndex, setQuestionIndex] = useState(0);
    const [userResponses, setUserResponses] = useState([]);
    const [timeLeft, setTimeLeft] = useState(3);
    const [isTimeout, setIsTimeout] = useState(false);
    // Memo
    const quizType = useMemo(() => {
        const pathSegments = location.pathname.split('/');
        const slug = pathSegments[2] || 'unknown'; // /quiz/:slug
        return {
            name: formatQuizName(slug),
            slug
        };
    }, [location.pathname]);

    const currentQuestion = questions ? questions[questionIndex] : null;

    const currentQuestionChoices = currentQuestion
        ? Object.entries(currentQuestion.answers)
        : null;

    const userResponse = userResponses[questionIndex];
    const isCorrectResponse = userResponse ? userResponse.isCorrect : null;
    const isResponded = userResponse !== undefined;

    // Methods
    const getCorrectAnswerKey = (answers) => Object.keys(answers).find(key => answers[key] === "true");
    const correctAnswerKey = currentQuestion ? getCorrectAnswerKey(currentQuestion.correct_answers) : null;



    const startTimer = () => {
        if (timerInterval.current) {
            clearInterval(timerInterval.current);
        }
        timerInterval.current = setInterval(() => {
            setTimeLeft((prev) => prev - 1);
        }, 1000);
    };
    const stopTimer = () => {
        setIsTimeout(true);
        if (timerInterval.current) {
            clearInterval(timerInterval.current);
            timerInterval.current = null;
        }
        setTimeLeft(0);
    };

    const resetTimer = () => {
        setTimeLeft(30);
        setIsTimeout(false);
        if (timerInterval.current) {
            clearInterval(timerInterval.current);
            timerInterval.current = null;
        }
    };


    const handleAnswerSubmit = (userChoice) => {
        if (!currentQuestion) return;
        const correctKey = getCorrectAnswerKey(currentQuestion.correct_answers);
        const correctAnswer = currentQuestion.answers[correctKey];
        const isCorrect = userChoice === null || isTimeout ? false : correctKey === userChoice;
        const response = {
            question: currentQuestion,
            userChoice: currentQuestion.answers[userChoice],
            correctAnswer,
            isCorrect,
            isTimeout,
        };
        setUserResponses((prev) => [...prev, response]);
        if (isCorrect) setScore((prev) => prev + 1);
    };
    const handleTimeout = () => {
        if (!isTimeout) return;
        handleAnswerSubmit(null);
    }
    const handleNextQuestion = () => {
        resetTimer();
        setQuestionIndex((prev) => prev + 1);
        startTimer();
    };
    const resetGame = () => {
        setScore(0);
        setQuestionIndex(0);
        setUserResponses([]);
        resetTimer();
    };

    // Effects
    useEffect(() => {
        if (timeLeft > 0) return;
        stopTimer();
    }, [timeLeft]);

    useEffect(() => {
        if (!isTimeout) return;
        handleTimeout();
    }, [isTimeout]);

    useEffect(() => {
        // Set when the user leaves this quiz, so a late response is ignored
        let ignore = false;

        const fetchData = async () => {
            try {
                const data = await fetchQuiz(10, 'code', 'easy', quizType.name);
                if (ignore) return;
                setQuestions(data);
                if (data) startTimer();
            } catch (error) {
                console.error(error);
            } finally {
                if (!ignore) setLoading(false);
            }
        };

        setLoading(true);
        setQuestions(null);
        resetGame();
        // No quiz is open on the home page
        if (quizType.slug !== 'unknown') fetchData();

        return () => {
            ignore = true;
        };
    }, [quizType.slug]);

    const value = {
        score,
        loading,
        quizType,
        currentQuestion,
        currentQuestionChoices,
        isCorrectResponse,
        isResponded,
        correctAnswerKey,
        timeLeft,
        isTimeout,
        startTimer,
        stopTimer,
        resetTimer,
        handleAnswerSubmit,
        handleNextQuestion,
    };

    return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
};

export const useGameContext = () => {
    const context = useContext(GameContext);
    if (!context) {
        throw new Error('useGameContext must be used within a GameProvider');
    }
    return context;
};