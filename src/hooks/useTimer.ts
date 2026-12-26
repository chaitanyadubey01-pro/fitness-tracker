import { useCallback, useEffect, useRef, useState } from 'react';

export function useTimer(initialSeconds = 90) {
  const [mode, setMode] = useState<'countdown' | 'stopwatch'>('countdown');
  const [duration, setDuration] = useState(initialSeconds);
  const [seconds, setSeconds] = useState(initialSeconds);
  const [isRunning, setIsRunning] = useState(false);
  const [hasFinished, setHasFinished] = useState(false);
  const intervalRef = useRef<number | null>(null);

  const stopInterval = useCallback(() => {
    if (intervalRef.current !== null) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (!isRunning) {
      stopInterval();
      return;
    }

    intervalRef.current = window.setInterval(() => {
      setSeconds((prev) => {
        if (mode === 'stopwatch') {
          return prev + 1;
        }
        if (prev <= 1) {
          setIsRunning(false);
          setHasFinished(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return stopInterval;
  }, [isRunning, mode, stopInterval]);

  const start = useCallback(() => {
    setHasFinished(false);
    if (mode === 'countdown' && seconds === 0) {
      setSeconds(duration);
    }
    setIsRunning(true);
  }, [mode, seconds, duration]);

  const pause = useCallback(() => setIsRunning(false), []);

  const reset = useCallback(
    (newDuration?: number) => {
      setIsRunning(false);
      setHasFinished(false);
      if (mode === 'stopwatch') {
        setSeconds(0);
      } else {
        const target = newDuration ?? duration;
        setDuration(target);
        setSeconds(target);
      }
    },
    [mode, duration]
  );

  const startPreset = useCallback((presetSeconds: number) => {
    setMode('countdown');
    setDuration(presetSeconds);
    setSeconds(presetSeconds);
    setHasFinished(false);
    setIsRunning(true);
  }, []);

  const switchMode = useCallback((nextMode: 'countdown' | 'stopwatch') => {
    setIsRunning(false);
    setHasFinished(false);
    setMode(nextMode);
    setSeconds(nextMode === 'stopwatch' ? 0 : duration);
  }, [duration]);

  const progress =
    mode === 'countdown' && duration > 0 ? Math.max(0, Math.min(1, seconds / duration)) : 0;

  return {
    mode,
    duration,
    seconds,
    isRunning,
    hasFinished,
    progress,
    start,
    pause,
    reset,
    startPreset,
    switchMode,
  };
}
