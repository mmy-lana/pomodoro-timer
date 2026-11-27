import React from 'react';
import { act, cleanup, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TimerProvider } from './TimerProvider';
import { useTimer } from '../hooks/useTimer';
import type { TimerContextType } from './TimerContext';
import { formatTime } from '../utils/formatTime';

// --- Minimal Web Audio stub so playSound is observable under jsdom ---

let oscillatorStarts = 0;

class FakeAudioContext {
  currentTime = 0;
  destination = {};

  createOscillator() {
    return {
      type: 'sine',
      frequency: { setValueAtTime: () => {} },
      connect: () => {},
      start: () => {
        oscillatorStarts += 1;
      },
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

beforeEach(() => {
  vi.useFakeTimers();
  window.setInterval = globalThis.setInterval.bind(globalThis);
  window.clearInterval = globalThis.clearInterval.bind(globalThis);
  oscillatorStarts = 0;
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

describe('TimerProvider engine — audit scenario suite', () => {
  it('initial display is 25:00 in work mode, stopped', () => {
    renderTimer();
    expect(timer.mode).toBe('work');
    expect(timer.isRunning).toBe(false);
    expect(timer.timeLeft).toBe(25 * 60);
    expect(formatTime(timer.timeLeft)).toBe('25:00');
  });

  it('decrements once per second (25:00 → 24:54 after 6 s)', () => {
    renderTimer();
    act(() => {
      timer.setIsRunning(true);
    });
    act(() => {
      vi.advanceTimersByTime(6000);
    });
    expect(formatTime(timer.timeLeft)).toBe('24:54');
  });

  it('pause holds the clock and resume continues exactly (24:54 → 24:51 in 3 s)', () => {
    renderTimer();
    act(() => {
      timer.setIsRunning(true);
    });
    act(() => {
      vi.advanceTimersByTime(6000);
    });
    act(() => {
      timer.setIsRunning(false);
    });
    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(formatTime(timer.timeLeft)).toBe('24:54');
    act(() => {
      timer.setIsRunning(true);
    });
    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(formatTime(timer.timeLeft)).toBe('24:51');
  });

  it('reset restores 25:00 and returns to the stopped state', () => {
    renderTimer();
    act(() => {
      timer.setIsRunning(true);
    });
    act(() => {
      vi.advanceTimersByTime(6000);
    });
    act(() => {
      timer.resetTimer();
    });
    expect(formatTime(timer.timeLeft)).toBe('25:00');
    expect(timer.isRunning).toBe(false);
  });

  it('completing a phase logs history, sounds the alarm, and loads the break', () => {
    renderTimer();
    act(() => {
      timer.setIsRunning(true);
      timer.setTimeLeft(2);
    });
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(timer.mode).toBe('short');
    expect(formatTime(timer.timeLeft)).toBe('05:00');
    expect(timer.isRunning).toBe(true); // autoStartBreaks default
    expect(timer.history[0]).toMatchObject({ mode: 'work', duration: 25 });
    expect(oscillatorStarts).toBe(1);
  });

  it('updateSettings recomputes the clock only while stopped (work=1 → 01:00)', () => {
    renderTimer();
    act(() => {
      timer.updateSettings({ workTime: 1 });
    });
    expect(formatTime(timer.timeLeft)).toBe('01:00');
    act(() => {
      timer.setIsRunning(true);
    });
    act(() => {
      timer.updateSettings({ workTime: 2 });
    });
    expect(formatTime(timer.timeLeft)).toBe('01:00'); // untouched while running
  });

  it('history: seeded entries, addHistoryEntry prepends, clearHistory empties', () => {
    renderTimer();
    expect(timer.history).toHaveLength(3);
    act(() => {
      timer.addHistoryEntry('work', 25);
    });
    expect(timer.history).toHaveLength(4);
    expect(timer.history[0]).toMatchObject({ mode: 'work', duration: 25 });
    act(() => {
      timer.clearHistory();
    });
    expect(timer.history).toHaveLength(0);
  });

  it('playSound is a guarded no-op when Web Audio is unavailable', () => {
    delete (window as { AudioContext?: unknown }).AudioContext;
    renderTimer();
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    expect(() =>
      act(() => {
        timer.playSound();
      }),
    ).not.toThrow();
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();
  });

  it('useTimer throws outside a TimerProvider', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<Probe />)).toThrow('useTimer must be used within a TimerProvider');
    error.mockRestore();
  });
});
