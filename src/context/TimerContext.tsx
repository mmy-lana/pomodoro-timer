import { createContext } from 'react';
import type { TimerMode, TimerSettings, HistoryEntry } from '../types';

export interface TimerContextType {
  mode: TimerMode;
  setMode: (mode: TimerMode) => void;
  timeLeft: number;
  setTimeLeft: React.Dispatch<React.SetStateAction<number>>;
  isRunning: boolean;
  setIsRunning: (running: boolean) => void;
  settings: TimerSettings;
  updateSettings: (settings: Partial<TimerSettings>) => void;
  history: HistoryEntry[];
  addHistoryEntry: (mode: TimerMode, duration: number) => void;
  clearHistory: () => void;
  resetTimer: () => void;
  playSound: () => void;
}

export const TimerContext = createContext<TimerContextType | undefined>(undefined);