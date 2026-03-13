import { useEffect, useRef } from 'react';
import { useTestStore } from '../store/testStore';

export const useTimer = (onTimeUp) => {
  const { timeRemaining, setTimeRemaining, currentSession } = useTestStore();
  const callbackRef = useRef(onTimeUp);
  callbackRef.current = onTimeUp;

  useEffect(() => {
    if (!currentSession || currentSession.mode !== 'exam' || timeRemaining <= 0) return;

    const interval = setInterval(() => {
      setTimeRemaining((prev) => {
        const next = prev - 1;
        if (next <= 0) {
          clearInterval(interval);
          callbackRef.current?.();
          return 0;
        }
        return next;
      });
    }, 1000);

    return () => clearInterval(interval);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentSession, setTimeRemaining]);

  return timeRemaining;
};
