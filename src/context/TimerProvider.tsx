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
  const [timeLeft, setTimeLeft] = useState<number>(defaultSettings.workTime * 60);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [history, setHistory] = useState<HistoryEntry[]>(mockHistory);
  const timerRef = useRef<number | null>(null);

  const getModeDuration = useCallback((targetMode: TimerMode, currentSettings: TimerSettings): number => {
    switch (targetMode) {
      case 'short': return currentSettings.shortBreak;
      case 'long': return currentSettings.longBreak;
      case 'work':
      default:
        return currentSettings.workTime;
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
  }, [settings, getModeDuration, playSound, addHistoryEntry]);

  useEffect(() => {
    if (isRunning) {
      timerRef.current = window.setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRunning]);

  useEffect(() => {
    if (timeLeft === 0 && isRunning) {
      if (timerRef.current) clearInterval(timerRef.current);
      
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