import React from 'react';
import { useTimer } from '../hooks/useTimer';
import { formatTime } from '../utils/formatTime';
import { Play, Pause, RotateCcw, SkipForward, Coffee, Brain, Sparkles } from 'lucide-react';
import type { TimerMode } from '../types';

export const Timer: React.FC = () => {
  const { mode, setMode, timeLeft, isRunning, setIsRunning, resetTimer, settings } = useTimer();

  const getPercentage = () => {
    let total = settings.workTime;
    if (mode === 'short') total = settings.shortBreak;
    if (mode === 'long') total = settings.longBreak;
    const totalSeconds = total * 60;
    return ((totalSeconds - timeLeft) / totalSeconds) * 100;
  };

  const modeConfigs: Record<TimerMode, { label: string; bg: string; text: string; accent: string; icon: React.ReactNode }> = {
    work: {
      label: 'Focus Session',
      bg: 'bg-rose-100/70',
      text: 'text-rose-700',
      accent: 'border-rose-400',
      icon: <Brain className="w-5 h-5 mr-1" />,
    },
    short: {
      label: 'Short Break',
      bg: 'bg-teal-100/70',
      text: 'text-teal-700',
      accent: 'border-teal-400',
      icon: <Coffee className="w-5 h-5 mr-1" />,
    },
    long: {
      label: 'Long Break',
      bg: 'bg-indigo-100/70',
      text: 'text-indigo-700',
      accent: 'border-indigo-400',
      icon: <Sparkles className="w-5 h-5 mr-1" />,
    },
  };

  return (
    <div className="flex flex-col items-center justify-center p-8 bg-white/95 backdrop-blur-md rounded-3xl border border-rose-100 shadow-xl shadow-rose-100/40 w-full transition-all duration-300">
      
      {/* Mode Switches */}
      <div className="flex bg-rose-50/50 p-1.5 rounded-2xl border border-rose-100/40 gap-1 w-full max-w-sm mb-8">
        {(['work', 'short', 'long'] as TimerMode[]).map((m) => (
          <button
            key={m}
            type="button"
            aria-pressed={mode === m}
            aria-label={
              m === 'work' ? 'Work session' : m === 'short' ? 'Short break' : 'Long break'
            }
            onClick={() => {
              setIsRunning(false);
              setMode(m);
            }}
            className={`flex-1 py-2.5 rounded-xl text-xs font-semibold tracking-wide capitalize transition-colors duration-300 ${
              mode === m
                ? 'bg-rose-500 text-white shadow-md shadow-rose-300/50'
                : 'text-rose-600/70 hover:bg-rose-50/80 hover:text-rose-700'
            }`}
          >
            {m}
          </button>
        ))}
      </div>

      {/* Visual Circle & Clock */}
      <div className="relative flex items-center justify-center w-64 h-64 md:w-72 md:h-72 mb-8">
        <svg className="absolute w-full h-full transform -rotate-90" viewBox="0 0 100 100">
          <circle
            cx="50"
            cy="50"
            r="44"
            className="stroke-rose-50"
            strokeWidth="4"
            fill="transparent"
          />
          <circle
            cx="50"
            cy="50"
            r="44"
            className="stroke-rose-400/80 transition-all duration-1000 ease-linear"
            strokeWidth="4"
            fill="transparent"
            strokeDasharray="276.4"
            strokeDashoffset={276.4 - (276.4 * getPercentage()) / 100}
            strokeLinecap="round"
          />
        </svg>

        <div className="flex flex-col items-center z-10">
          <span className={`flex items-center px-3.5 py-1.5 rounded-full text-xs font-bold tracking-wider mb-2 ${modeConfigs[mode].bg} ${modeConfigs[mode].text}`}>
            {modeConfigs[mode].icon}
            {modeConfigs[mode].label}
          </span>
          <span className="text-5xl md:text-6xl font-black text-rose-950 font-mono tracking-tighter">
            {formatTime(timeLeft)}
          </span>
        </div>
      </div>

      {/* Control Buttons */}
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={resetTimer}
          className="p-3.5 rounded-2xl bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-100 transition-[background-color,transform] active:scale-95"
          aria-label="Reset timer"
          title="Reset Timer"
        >
          <RotateCcw className="w-5 h-5" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => setIsRunning(!isRunning)}
          className="p-5 rounded-2xl bg-rose-500 hover:bg-rose-600 text-white shadow-lg shadow-rose-300/50 transition-[background-color,transform] active:scale-95 flex items-center justify-center"
          aria-label={isRunning ? 'Pause timer' : 'Start timer'}
          aria-pressed={isRunning}
          title={isRunning ? 'Pause' : 'Start'}
        >
          {isRunning ? <Pause className="w-6 h-6 fill-white" aria-hidden="true" /> : <Play className="w-6 h-6 fill-white ml-0.5" aria-hidden="true" />}
        </button>

        <button
          type="button"
          onClick={() => {
            setIsRunning(false);
            const modes: TimerMode[] = ['work', 'short', 'long'];
            const nextIndex = (modes.indexOf(mode) + 1) % modes.length;
            setMode(modes[nextIndex]);
          }}
          className="p-3.5 rounded-2xl bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-100 transition-[background-color,transform] active:scale-95"
          aria-label="Skip to the next phase"
          title="Skip Mode"
        >
          <SkipForward className="w-5 h-5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};