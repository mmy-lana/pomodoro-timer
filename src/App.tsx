import React from 'react';
import { TimerProvider } from './context/TimerProvider';
import { Timer } from './components/Timer';
import { Settings } from './components/Settings';
import { HistoryLog } from './components/HistoryLog';
import { Timer as ClockIcon } from 'lucide-react';

const App: React.FC = () => {
  return (
    <TimerProvider>
      <div className="min-h-screen w-full bg-[#FFF9F9] text-rose-950 selection:bg-rose-100/80 flex flex-col justify-between p-4 md:p-8 relative overflow-hidden">
        
        {/* Abstract Pastel Background Shapes */}
        <div className="absolute top-[-10%] left-[-10%] w-[300px] h-[300px] md:w-[500px] md:h-[500px] rounded-full bg-rose-200/30 blur-3xl -z-10" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[300px] h-[300px] md:w-[500px] md:h-[500px] rounded-full bg-teal-100/30 blur-3xl -z-10" />

        {/* Global Navigation Bar */}
        <header className="max-w-6xl w-full mx-auto flex items-center justify-between mb-8">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 bg-rose-500 rounded-2xl shadow-md shadow-rose-300/40">
              <ClockIcon className="w-5 h-5 text-white animate-pulse" />
            </div>
            <div>
              <h1 className="text-md font-extrabold tracking-tight text-rose-950">Tomatillo</h1>
              <p className="text-[10px] font-bold text-rose-900/40 uppercase tracking-widest">Minimal Timer</p>
            </div>
          </div>
          <a
            href="https://github.com/mmy-lana/pomodoro-timer"
            target="_blank"
            rel="noreferrer"
            className="p-2.5 rounded-2xl bg-white/75 hover:bg-white border border-rose-100 transition-all text-rose-900/60 hover:text-rose-950"
            aria-label="GitHub Repository"
          >
            <svg className="w-5.5 h-5.5 fill-current" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.166 6.839 9.489.5.092.682-.217.682-.482 0-.237-.008-.866-.013-1.7-2.782.603-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.464-1.11-1.464-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.831.092-.646.35-1.086.636-1.336-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.579.688.481C19.137 20.162 22 16.418 22 12c0-5.523-4.477-10-10-10z" />
            </svg>
          </a>
        </header>

        {/* Modular Grid Layout Framework */}
        <main className="max-w-6xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 items-start flex-1 mb-8">
          {/* Main Action Focal Container */}
          <section className="lg:col-span-7 xl:col-span-8 flex justify-center">
            <Timer />
          </section>

          {/* Configuration & Analytics Panels */}
          <aside className="lg:col-span-5 xl:col-span-4 flex flex-col gap-6 w-full">
            <Settings />
            <HistoryLog />
          </aside>
        </main>

        {/* Application Footer */}
        <footer className="max-w-6xl w-full mx-auto text-center border-t border-rose-100/40 pt-4">
          <p className="text-xs font-semibold text-rose-900/40">
            Tomatillo Pomodoro — Designed with soft Crimson & Pastel Aesthetic.
          </p>
        </footer>
      </div>
    </TimerProvider>
  );
};

export default App;