import React, { useEffect, useState } from 'react'
import { useGameContext } from '@/contexts/GameContext';

const Timer = () => {
    const { timeLeft } = useGameContext();

    return (
        <div className="text-white text-center w-full">
            <div className=''>
                <div className="label-text">Timer</div>
                <div className="time-left h4 !leading-[140%]">{timeLeft} s</div>
            </div>
        </div>
    );
}

export default Timer;