import React, { useEffect, useRef, useState } from 'react';

const SECONDS = 30;
const URGENT_SECONDS = 5;

// Counts down to a fixed time, so it stays right when a background tab slows its timers.
// It only exists while a question is waiting for an answer.
const Timer = ({ onTimeout }) => {
  const [timeLeft, setTimeLeft] = useState(SECONDS);
  const timeoutHandler = useRef(onTimeout);

  useEffect(() => {
    timeoutHandler.current = onTimeout;
  });

  useEffect(() => {
    const deadline = Date.now() + SECONDS * 1000;
    const interval = setInterval(() => {
      const left = Math.ceil((deadline - Date.now()) / 1000);
      setTimeLeft(Math.max(left, 0));
      if (left > 0) return;
      clearInterval(interval);
      timeoutHandler.current();
    }, 200);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className={`timer text-white text-center w-full ${timeLeft <= URGENT_SECONDS ? 'urgent' : ''}`}>
      <div className="label-text">Timer</div>
      <div className="time-left w-max mx-auto h4 !leading-[140%]">{timeLeft} s</div>
      <div className="timer-bar" aria-hidden="true">
        <span style={{ transform: `scaleX(${timeLeft / SECONDS})` }} />
      </div>
    </div>
  );
};

export default Timer;
