# 🍅 Tomatillo — Pomodoro Timer with Sound & History

A beautiful, responsive, and minimalist Pomodoro application designed to boost productivity. Engineered with **React 19**, **TypeScript**, **Vite**, and **Tailwind CSS v4** [1].

**🔗 Live Demo:** [pomodoro-timer-one-tau.vercel.app](https://pomodoro-timer-one-tau.vercel.app)

---

## ✨ Features

- **Sequential Mode Cycling:** Easily switch or auto-transition between **Focus Session**, **Short Break**, and **Long Break** modes.
- **Synthesized Audio Engine:** Built-in Web Audio API synthesizer featuring three alerts (*Bell*, *Digital*, and *Retro*) with fully adjustable volume control—zero heavy assets or loading delays.
- **Dynamic Session Tracker:** A persistent history log that tracks completed sessions and cumulative productive focus minutes.
- **Automation Settings:** Optional toggles to automatically trigger consecutive break and work countdowns without manual intervention.
- **Tomato/Crimson Pastel Palette:** Relaxing aesthetic styled using Tailwind CSS v4's modern styling guidelines [1].
- **Production-Ready & Strict Mode Compliant:** Clean context architecture that runs flawlessly under React Strict Mode without duplicate audio triggers or double history entries.

---

## 🛠️ Tech Stack

- **Framework:** [React 19 (TypeScript)](https://react.dev/)
- **Build Tool:** [Vite](https://vite.dev/)
- **Styles:** [Tailwind CSS v4](https://tailwindcss.com/)
- **Icons:** [Lucide React](https://lucide.dev/)

---

## 🚀 Getting Started

Follow these steps to run the project locally:

### 1. Clone & Install Dependencies
```bash
git clone <repository-url>
cd pomodoro-timer
npm install
```

### 2. Run Development Server
```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser to test.

### 3. Build for Production
```bash
npm run build
```

---

## 📂 Project Architecture

```text
src/
├── types/
│   └── index.ts               # App TS interface definitions
├── utils/
│   └── formatTime.ts          # MM:SS string formatter
├── context/
│   ├── TimerContext.ts        # Pure React Context instance (ESLint Compliant)
│   └── TimerProvider.tsx      # Timer state engine & interval manager
├── hooks/
│   └── useTimer.ts            # Consumed context hook helper
├── components/
│   ├── Timer.tsx              # Interactive countdown card & circular track
│   ├── Settings.tsx           # Duration, automation & audio controller
│   └── HistoryLog.tsx         # Active session feed & stat metrics
├── App.tsx                    # Shell layout & aesthetic background wrapper
└── main.tsx                   # React entry point
```

---

## ☁️ Deployment

The project is pre-configured for seamless deployment to **Vercel** with optimized routes handling.

```json
{
  "cleanUrls": true,
  "framework": "vite",
  "routes": [
    { "handle": "filesystem" },
    { "src": "/(.*)", "dest": "/index.html" }
  ]
}
```
