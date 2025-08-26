import React, {  useEffect, useState } from 'react'
import { useGameContext } from '@/contexts/GameContext';

const Timer = () => {
    const { timeLeft, isTimeout, startTimer, stopTimer } = useGameContext();

    useEffect(() => {
        startTimer();
        return () => stopTimer();
    }, []);

    return (
        <div className="text-white text-center w-full">

            {isTimeout ? (
                <div className="label-text">Time's up!</div>
            ) : (
                <div className=''>
                    <div className="label-text">Timer</div>
                    <div className="time-left h4 !leading-[140%]">{timeLeft} s</div>
                </div>
            )}
        </div>
    );
}

export default Timer;