import React, { useState, useEffect, useRef, useCallback } from 'react';
import type { TimerMode, TimerSettings, HistoryEntry } from '../types';
import { TimerContext } from './TimerContext';

const defaultSettings: TimerSettings = {
  workTime: 25,
  shortBreak: 5,
  longBreak: 15,
  autoStartBreaks: true,
  autoStartWork: false,
  soundVolume: 70,
  soundType: 'bell',
};

const mockHistory: HistoryEntry[] = [
  { id: '1', mode: 'work', duration: 25, completedAt: new Date(Date.now() - 7200000).toISOString() },
  { id: '2', mode: 'short', duration: 5, completedAt: new Date(Date.now() - 6480000).toISOString() },
  { id: '3', mode: 'work', duration: 25, completedAt: new Date(Date.now() - 2880000).toISOString() },
];

export const TimerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<TimerSettings>(defaultSettings);
  const [mode, setModeState] = useState<TimerMode>('work');
  const [timeLeft, setTimeLeftState] = useState<number>(defaultSettings.workTime * 60);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [history, setHistory] = useState<HistoryEntry[]>(mockHistory);
  const timerRef = useRef<number | null>(null);
  // Absolute wall-clock deadline (ms since epoch) of the countdown target.
  // Deriving the remaining seconds from Date.now() instead of accumulating
  // interval ticks keeps the timer exact under background-tab throttling
  // (sparse ticks) and long runs (interval jitter): no drift accumulates, and
  // a hidden/frozen tab catches up on its first tick after resume.
  const deadlineRef = useRef<number | null>(null);
  const timeLeftRef = useRef(timeLeft);
  useEffect(() => {
    timeLeftRef.current = timeLeft;
  });

  const getModeDuration = useCallback((targetMode: TimerMode, currentSettings: TimerSettings): number => {
    switch (targetMode) {
      case 'short': return currentSettings.shortBreak;
      case 'long': return currentSettings.longBreak;
      case 'work':
      default:
        return currentSettings.workTime;
    }
  }, []);

  // Wall-clock-anchored setter (same signature as the raw state setter): every
  // target change re-anchors the deadline at call time, so a running countdown
  // can never drift from the wall clock and auto-started phases keep ticking.
  const setTimeLeft = useCallback<React.Dispatch<React.SetStateAction<number>>>((action) => {
    const requestedAt = Date.now();
    if (typeof action === 'function') {
      setTimeLeftState((prev) => {
        const next = action(prev);
        deadlineRef.current = requestedAt + next * 1000;
        return next;
      });
    } else {
      // Anchor synchronously: a tick that fires before the next render must
      // already see the new target and cannot clobber it with a stale value.
      deadlineRef.current = requestedAt + action * 1000;
      setTimeLeftState(action);
    }
  }, []);

  const playSound = useCallback(() => {
    try {
      const audioContext = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
      const osc = audioContext.createOscillator();
      const gainNode = audioContext.createGain();

      osc.connect(gainNode);
      gainNode.connect(audioContext.destination);

      const volumeMultiplier = settings.soundVolume / 100;

      if (settings.soundType === 'bell') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(587.33, audioContext.currentTime);
        gainNode.gain.setValueAtTime(0.5 * volumeMultiplier, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 1.2);
        osc.start();
        osc.stop(audioContext.currentTime + 1.2);
      } else if (settings.soundType === 'digital') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(880, audioContext.currentTime);
        gainNode.gain.setValueAtTime(0.4 * volumeMultiplier, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.4);
        osc.start();
        osc.stop(audioContext.currentTime + 0.4);
      } else {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(440, audioContext.currentTime);
        gainNode.gain.setValueAtTime(0.3 * volumeMultiplier, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.6);
        osc.start();
        osc.stop(audioContext.currentTime + 0.6);
      }
    } catch (e) {
      console.warn("Audio Context playback blocked or unsupported.", e);
    }
  }, [settings.soundVolume, settings.soundType]);

  const setMode = (newMode: TimerMode) => {
    setModeState(newMode);
    setTimeLeft(getModeDuration(newMode, settings) * 60);
  };

  const resetTimer = () => {
    setIsRunning(false);
    setTimeLeft(getModeDuration(mode, settings) * 60);
  };

  const updateSettings = (newSettings: Partial<TimerSettings>) => {
    setSettings((prev) => {
      const updated = { ...prev, ...newSettings };
      if (!isRunning) {
        setTimeLeft(getModeDuration(mode, updated) * 60);
      }
      return updated;
    });
  };

  const addHistoryEntry = useCallback((entryMode: TimerMode, duration: number) => {
    const newEntry: HistoryEntry = {
      id: crypto.randomUUID(),
      mode: entryMode,
      duration,
      completedAt: new Date().toISOString(),
    };
    setHistory((prev) => [newEntry, ...prev]);
  }, []);

  const clearHistory = () => {
    setHistory([]);
  };

  const handleModeTransition = useCallback((finishedMode: TimerMode) => {
    playSound();
    addHistoryEntry(finishedMode, getModeDuration(finishedMode, settings));

    const nextMode: TimerMode = finishedMode === 'work' ? 'short' : 'work';
    setModeState(nextMode);
    setTimeLeft(getModeDuration(nextMode, settings) * 60);

    const shouldAutoStart = (nextMode === 'work' && settings.autoStartWork) || 
                            (nextMode !== 'work' && settings.autoStartBreaks);
    setIsRunning(shouldAutoStart);
  }, [settings, getModeDuration, playSound, addHistoryEntry, setTimeLeft]);

  useEffect(() => {
    if (isRunning) {
      deadlineRef.current = Date.now() + timeLeftRef.current * 1000;
      timerRef.current = window.setInterval(() => {
        const deadline = deadlineRef.current;
        if (deadline === null) return;
        // Deadline-derived remaining time: late or suppressed ticks can never
        // lose (or double-count) a second.
        setTimeLeftState(Math.max(0, Math.ceil((deadline - Date.now()) / 1000)));
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
      if (deadlineRef.current !== null) {
        // Snap the paused display to the wall clock so no partial second is
        // lost across pause/resume.
        setTimeLeftState(Math.max(0, Math.ceil((deadlineRef.current - Date.now()) / 1000)));
        deadlineRef.current = null;
      }
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRunning]);

  useEffect(() => {
    if (timeLeft === 0 && isRunning) {
      // Keep the interval alive across the transition: when the next phase
      // auto-starts, isRunning never flips and the tick must continue (the
      // anchored setTimeLeft re-targets the deadline to the new phase).
      const renderTimeout = setTimeout(() => {
        handleModeTransition(mode);
      }, 0);

      return () => clearTimeout(renderTimeout);
    }
  }, [timeLeft, isRunning, mode, handleModeTransition]);

  return (
    <TimerContext.Provider
      value={{
        mode,
        setMode,
        timeLeft,
        setTimeLeft,
        isRunning,
        setIsRunning,
        settings,
        updateSettings,
        history,
        addHistoryEntry,
        clearHistory,
        resetTimer,
        playSound,
      }}
    >
      {children}
    </TimerContext.Provider>
  );
};