import React from 'react';
import { act, cleanup, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TimerProvider } from './TimerProvider';
import { useTimer } from '../hooks/useTimer';
import type { TimerContextType } from './TimerContext';
import type { TimerMode } from '../types';
import { formatTime } from '../utils/formatTime';

// --- Minimal silent Web Audio stub so transitions stay quiet under jsdom ---

class FakeAudioContext {
  currentTime = 0;
  destination = {};

  createOscillator() {
    return {
      type: 'sine',
      frequency: { setValueAtTime: () => {} },
      connect: () => {},
      start: () => {},
      stop: () => {},
    };
  }

  createGain() {
    return {
      connect: () => {},
      gain: {
        setValueAtTime: () => {},
        exponentialRampToValueAtTime: () => {},
      },
    };
  }
}

const originalAudioContext: typeof AudioContext | undefined = window.AudioContext;

// The engine ticks through window.setInterval, which can bypass the faked
// globals under the jsdom environment; keep a handle on the real pair and
// re-point window at the fake clock inside each test.
const realSetInterval = window.setInterval.bind(window);
const realClearInterval = window.clearInterval.bind(window);

let timer!: TimerContextType;

const setTimer = (t: TimerContextType) => {
  timer = t;
};

const Probe: React.FC = () => {
  setTimer(useTimer());
  return null;
};

const renderTimer = () =>
  render(
    <TimerProvider>
      <Probe />
    </TimerProvider>,
  );

// Replace the interval source with a manual tick collector so a test can fire
// ticks at arbitrary (e.g. throttled) spacing while the fake clock still owns
// Date.now().
const collectTicks = () => {
  const ticks: Array<() => void> = [];
  window.setInterval = ((fn: () => void) => {
    ticks.push(fn);
    return 1;
  }) as unknown as typeof window.setInterval;
  window.clearInterval = (() => {}) as unknown as typeof window.clearInterval;
  return ticks;
};

beforeEach(() => {
  vi.useFakeTimers();
  window.setInterval = globalThis.setInterval.bind(globalThis);
  window.clearInterval = globalThis.clearInterval.bind(globalThis);
  window.AudioContext = FakeAudioContext as unknown as typeof AudioContext;
});

afterEach(() => {
  cleanup();
  window.setInterval = realSetInterval;
  window.clearInterval = realClearInterval;
  vi.useRealTimers();
  if (originalAudioContext === undefined) {
    delete (window as { AudioContext?: unknown }).AudioContext;
  } else {
    window.AudioContext = originalAudioContext;
  }
});

describe('background-tab throttling (BATCH-05)', () => {
  it('sparse background ticks (1/min) stay wall-clock aligned', () => {
    renderTimer();
    const ticks = collectTicks();
    act(() => {
      timer.setIsRunning(true);
    });

    // Chrome's intensive throttling fires a hidden page's timers at most once
    // a minute: simulate 5 hidden minutes with a single tick each.
    for (let minute = 1; minute <= 5; minute += 1) {
      act(() => {
        vi.advanceTimersByTime(60_000);
        ticks.forEach((tick) => tick());
      });
    }

    expect(formatTime(timer.timeLeft)).toBe('20:00');
    expect(timer.isRunning).toBe(true);
  });

  it('a frozen tab catches up completely on its first tick after resume', () => {
    renderTimer();
    const ticks = collectTicks();
    act(() => {
      timer.setIsRunning(true);
    });
    act(() => {
      vi.advanceTimersByTime(6_000);
      ticks.forEach((tick) => tick());
    });
    expect(formatTime(timer.timeLeft)).toBe('24:54');

    // Frozen/hidden deep sleep: wall time passes with zero ticks fired.
    act(() => {
      vi.advanceTimersByTime(300_000);
    });
    expect(formatTime(timer.timeLeft)).toBe('24:54'); // display suspended

    // First tick after resume must restore exact wall-clock alignment.
    act(() => {
      ticks.forEach((tick) => tick());
    });
    expect(formatTime(timer.timeLeft)).toBe('19:54'); // 25:00 − 5:06, zero lag
    expect(timer.isRunning).toBe(true);
  });
});

describe('long-run drift (BATCH-05)', () => {
  it('two-hour soak with auto-start cycles tracks the wall clock to the second', () => {
    renderTimer();
    act(() => {
      timer.clearHistory();
      timer.updateSettings({ autoStartWork: true });
    });
    act(() => {
      timer.setIsRunning(true);
    });

    // work 25 / short 5 auto-started cycle: W1 0–25, S1 25–30, W2 30–55,
    // S2 55–60, W3 60–85, S3 85–90, W4 90–115, S4 115–120 min …
    const checkpoints: Array<[number, string, TimerMode, number]> = [
      // [elapsed seconds, display, mode, completed phases so far]
      [10 * 60, '15:00', 'work', 0],
      [50 * 60, '05:00', 'work', 2],
      [88 * 60, '02:00', 'short', 5],
      [118 * 60, '02:00', 'short', 7],
    ];
    let nextCheckpoint = 0;

    for (let second = 1; second <= 120 * 60; second += 1) {
      act(() => {
        vi.advanceTimersByTime(1000);
      });
      const checkpoint = checkpoints[nextCheckpoint];
      if (checkpoint && checkpoint[0] === second) {
        expect(formatTime(timer.timeLeft)).toBe(checkpoint[1]);
        expect(timer.mode).toBe(checkpoint[2]);
        expect(timer.history).toHaveLength(checkpoint[3]);
        nextCheckpoint += 1;
      }
    }

    expect(nextCheckpoint).toBe(checkpoints.length);
    expect(timer.isRunning).toBe(true);
  }, 60_000);

  it('irregular tick jitter accumulates no drift over 20 simulated minutes', () => {
    renderTimer();
    const ticks = collectTicks();
    act(() => {
      timer.setIsRunning(true);
    });

    // Deterministic interval jitter around the nominal 1000 ms — the pattern
    // real setInterval drift shows under load. The display must equal the
    // wall-clock remaining time at every checkpoint regardless of tick shape.
    const jitterCycle = [0, 120, -80, 250, -150, 60, -40, 200];
    const checkpointsMs = [5, 10, 15, 20].map((m) => m * 60 * 1000);
    let nextCheckpoint = 0;
    let elapsed = 0;
    let tickCount = 0;

    while (elapsed < 20 * 60 * 1000) {
      const step = 1000 + jitterCycle[tickCount % jitterCycle.length];
      act(() => {
        vi.advanceTimersByTime(step);
        ticks.forEach((tick) => tick());
      });
      elapsed += step;
      tickCount += 1;

      if (nextCheckpoint < checkpointsMs.length && elapsed >= checkpointsMs[nextCheckpoint]) {
        expect(timer.timeLeft).toBe(Math.ceil((25 * 60 * 1000 - elapsed) / 1000));
        nextCheckpoint += 1;
      }
    }

    expect(nextCheckpoint).toBe(checkpointsMs.length);
    expect(tickCount).toBeGreaterThan(1100); // well past 1:1 tick-to-second
  }, 60_000);
});
