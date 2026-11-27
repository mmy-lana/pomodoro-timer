import React from 'react';
import { useTimer } from '../hooks/useTimer';
import { Settings as SettingsIcon, Volume2, Music } from 'lucide-react';
import type { TimerSettings } from '../types';

export const Settings: React.FC = () => {
	const { settings, updateSettings, playSound } = useTimer();

  const handleTimeChange = (key: keyof TimerSettings, value: number) => {
    // Restrict positive values
    if (value > 0 && value <= 180) {
      updateSettings({ [key]: value });
    }
  };

  return (
    <div className="bg-white/95 backdrop-blur-md rounded-3xl border border-rose-100 shadow-xl shadow-rose-100/40 p-6 w-full flex flex-col">
      <div className="flex items-center gap-2 mb-6 pb-4 border-b border-rose-100/50">
        <SettingsIcon className="w-5 h-5 text-rose-500" />
        <h2 className="text-lg font-bold text-rose-950">Timer Settings</h2>
      </div>

      {/* Durations */}
      <div className="space-y-4 mb-6">
        <h3 className="text-xs font-bold text-rose-900/60 uppercase tracking-widest">Time (Minutes)</h3>
        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="block text-[11px] font-medium text-rose-700/80 mb-1">Work</label>
            <input
              type="number"
              aria-label="Work duration (minutes)"
              value={settings.workTime}
              onChange={(e) => handleTimeChange('workTime', parseInt(e.target.value) || 0)}
              className="w-full px-3 py-2 bg-rose-50/50 border border-rose-100 rounded-xl text-rose-950 font-semibold focus:outline-none focus:ring-2 focus:ring-rose-400 focus:border-transparent text-sm"
            />
          </div>
          <div>
            <label className="block text-[11px] font-medium text-rose-700/80 mb-1">Short</label>
            <input
              type="number"
              aria-label="Short break duration (minutes)"
              value={settings.shortBreak}
              onChange={(e) => handleTimeChange('shortBreak', parseInt(e.target.value) || 0)}
              className="w-full px-3 py-2 bg-rose-50/50 border border-rose-100 rounded-xl text-rose-950 font-semibold focus:outline-none focus:ring-2 focus:ring-rose-400 focus:border-transparent text-sm"
            />
          </div>
          <div>
            <label className="block text-[11px] font-medium text-rose-700/80 mb-1">Long</label>
            <input
              type="number"
              aria-label="Long break duration (minutes)"
              value={settings.longBreak}
              onChange={(e) => handleTimeChange('longBreak', parseInt(e.target.value) || 0)}
              className="w-full px-3 py-2 bg-rose-50/50 border border-rose-100 rounded-xl text-rose-950 font-semibold focus:outline-none focus:ring-2 focus:ring-rose-400 focus:border-transparent text-sm"
            />
          </div>
        </div>
      </div>

      {/* Sound System Config */}
      <div className="space-y-4 mb-6 pt-2">
        <h3 className="text-xs font-bold text-rose-900/60 uppercase tracking-widest flex items-center gap-1">
          <Music className="w-3.5 h-3.5" />
          Sound Config
        </h3>
        
        {/* Sound Selection */}
        <div className="flex gap-2">
          {(['bell', 'digital', 'retro'] as const).map((sound) => (
            <button
              key={sound}
              onClick={() => {
                updateSettings({ soundType: sound });
                setTimeout(() => playSound(), 50);
              }}
              className={`flex-1 py-1.5 px-2 text-xs font-semibold rounded-lg capitalize border transition-all ${
                settings.soundType === sound
                  ? 'bg-rose-100 text-rose-700 border-rose-300'
                  : 'bg-white text-rose-700 hover:bg-rose-50/50 border-rose-100'
              }`}
            >
              {sound}
            </button>
          ))}
        </div>

        {/* Volume Level */}
        <div>
          <div className="flex justify-between items-center mb-1.5">
            <span className="text-[11px] font-medium text-rose-700/80 flex items-center gap-1">
              <Volume2 className="w-3 h-3" /> Volume
            </span>
            <span className="text-xs font-semibold text-rose-950">{settings.soundVolume}%</span>
          </div>
          <input
            type="range"
            aria-label="Volume"
            min="0"
            max="100"
            value={settings.soundVolume}
            onChange={(e) => updateSettings({ soundVolume: parseInt(e.target.value) })}
            className="w-full accent-rose-500 cursor-pointer rounded-lg"
          />
        </div>
      </div>

      {/* Automation Switches */}
      <div className="space-y-3 pt-4 border-t border-rose-100/50">
        <label className="flex items-center justify-between cursor-pointer">
          <span className="text-xs font-semibold text-rose-950">Auto-start Breaks</span>
          <input
            type="checkbox"
            checked={settings.autoStartBreaks}
            onChange={(e) => updateSettings({ autoStartBreaks: e.target.checked })}
            className="w-6 h-6 rounded text-rose-500 accent-rose-500 border-rose-300 focus:ring-rose-400"
          />
        </label>
        <label className="flex items-center justify-between cursor-pointer">
          <span className="text-xs font-semibold text-rose-950">Auto-start Work</span>
          <input
            type="checkbox"
            checked={settings.autoStartWork}
            onChange={(e) => updateSettings({ autoStartWork: e.target.checked })}
            className="w-6 h-6 rounded text-rose-500 accent-rose-500 border-rose-300 focus:ring-rose-400"
          />
        </label>
      </div>
    </div>
  );
};