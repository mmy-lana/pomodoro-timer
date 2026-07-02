export type TimerMode = 'work' | 'short' | 'long';

export interface TimerSettings {
  workTime: number; // in minutes
  shortBreak: number; // in minutes
  longBreak: number; // in minutes
  autoStartBreaks: boolean;
  autoStartWork: boolean;
  soundVolume: number; // 0 to 100
  soundType: 'digital' | 'bell' | 'retro';
}

export interface HistoryEntry {
  id: string;
  mode: TimerMode;
  duration: number; // in minutes
  completedAt: string; // ISO date string
}