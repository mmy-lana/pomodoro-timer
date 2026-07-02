import React from 'react';
import { useTimer } from '../hooks/useTimer';
import { History, Trash2, Calendar, Award } from 'lucide-react';

export const HistoryLog: React.FC = () => {
  const { history, clearHistory } = useTimer();

  const totalFocusTime = history
    .filter((entry) => entry.mode === 'work')
    .reduce((total, entry) => total + entry.duration, 0);

  return (
    <div className="bg-white/95 backdrop-blur-md rounded-3xl border border-rose-100 shadow-xl shadow-rose-100/40 p-6 w-full flex flex-col h-full min-h-[300px] max-h-[450px]">
      <div className="flex items-center justify-between mb-4 pb-4 border-b border-rose-100/50">
        <div className="flex items-center gap-2">
          <History className="w-5 h-5 text-rose-500" />
          <h2 className="text-lg font-bold text-rose-950">History Log</h2>
        </div>
        {history.length > 0 && (
          <button
            onClick={clearHistory}
            className="p-1.5 hover:bg-rose-100 text-rose-500 hover:text-rose-600 rounded-lg transition-all"
            title="Clear History"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Aggregate Stat Display */}
      <div className="bg-rose-50/50 rounded-2xl border border-rose-100/40 p-3 mb-4 flex items-center gap-3">
        <div className="p-2.5 bg-rose-500 text-white rounded-xl">
          <Award className="w-5 h-5" />
        </div>
        <div>
          <p className="text-[10px] uppercase font-bold text-rose-900/50 tracking-wider">Total Active Focus</p>
          <p className="text-lg font-black text-rose-950">{totalFocusTime} minutes</p>
        </div>
      </div>

      {/* Log Feed */}
      <div className="flex-1 overflow-y-auto space-y-2 pr-1 scrollbar-thin scrollbar-thumb-rose-100">
        {history.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center py-8">
            <span className="text-3xl mb-1">⏳</span>
            <p className="text-xs font-semibold text-rose-900/40">No completed sessions yet.</p>
          </div>
        ) : (
          history.map((entry) => (
            <div
              key={entry.id}
              className="flex items-center justify-between p-3 rounded-xl border border-rose-50 bg-rose-50/20 hover:bg-rose-50/40 transition-all"
            >
              <div className="flex items-center gap-2.5">
                <span className={`w-2.5 h-2.5 rounded-full ${entry.mode === 'work' ? 'bg-rose-500' : 'bg-teal-500'}`} />
                <div>
                  <p className="text-xs font-bold text-rose-950 capitalize">
                    {entry.mode === 'work' ? 'Focus Block' : 'Relax Period'}
                  </p>
                  <p className="text-[10px] text-rose-900/40 flex items-center gap-1">
                    <Calendar className="w-2.5 h-2.5" />
                    {new Date(entry.completedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>
              <span className="text-xs font-bold text-rose-950">+{entry.duration}m</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
};