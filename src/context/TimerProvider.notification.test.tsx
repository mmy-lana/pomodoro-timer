import React from 'react';
import { act, cleanup, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TimerProvider } from './TimerProvider';
import { useTimer } from '../hooks/useTimer';
import type { TimerContextType } from './TimerContext';

// --- Web Audio stub that records the notification tone actually scheduled ---

interface RecordedSound {
  type: OscillatorType;
  frequency: number;
  gainStart: number;
  rampTo: number;
  rampEnd: number;
  stopAt: number;
  started: boolean;
}

let sounds: RecordedSound[] = [];
let current: RecordedSound | null = null;

class FakeAudioContext {
  currentTime = 0;
  destination = {};

  createOscillator() {
    current = {
      type: 'sine',
      frequency: 0,
      gainStart: 0,
      rampTo: 0,
      rampEnd: 0,
      stopAt: 0,
      started: false,
    };
    sounds.push(current);
    return {
      set type(value: OscillatorType) {
        if (current) current.type = value;
      },
      get type() {
        return current ? current.type : 'sine';
      },
      frequency: {
        setValueAtTime: (value: number) => {
          if (current) current.frequency = value;
        },
      },
      connect: () => {},
      start: () => {
        if (current) current.started = true;
      },
      stop: (at: number) => {
        if (current) current.stopAt = at;
      },
    };
  }

  createGain() {
    return {
      connect: () => {},
      gain: {
        setValueAtTime: (value: number) => {
          if (current) current.gainStart = value;
        },
        exponentialRampToValueAtTime: (value: number, at: number) => {
          if (current) {
            current.rampTo = value;
            current.rampEnd = at;
          }
        },
      },
    };
  }
}

const originalAudioContext: typeof AudioContext | undefined = window.AudioContext;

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

// Run a short phase to completion: 2 s left, then step 1 s at a time (ticks
// are interval-phased) until the countdown hits zero and the deferred
// transition fires.
const completeCurrentPhase = () => {
  const historyBefore = timer.history.length;
  act(() => {
    timer.setTimeLeft(2);
  });
  for (let i = 0; i < 5 && timer.history.length === historyBefore; i += 1) {
    act(() => {
      vi.advanceTimersByTime(1000);
    });
  }
  expect(timer.history.length).toBe(historyBefore + 1);
};

beforeEach(() => {
  vi.useFakeTimers();
  window.setInterval = globalThis.setInterval.bind(globalThis);
  window.clearInterval = globalThis.clearInterval.bind(globalThis);
  sounds = [];
  current = null;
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

describe('notification flow (BATCH-05)', () => {
  it('a completed phase emits exactly one alarm — bell (sine 587.33 Hz, 1.2 s decay)', () => {
    renderTimer();
    act(() => {
      timer.setIsRunning(true);
    });
    completeCurrentPhase();

    expect(sounds).toHaveLength(1);
    const alarm = sounds[0];
    expect(alarm.type).toBe('sine');
    expect(alarm.frequency).toBe(587.33);
    expect(alarm.gainStart).toBeCloseTo(0.35); // 0.5 × 70 % default volume
    expect(alarm.rampTo).toBe(0.01);
    expect(alarm.rampEnd).toBeCloseTo(1.2);
    expect(alarm.started).toBe(true);
    expect(alarm.stopAt).toBeCloseTo(1.2);
  });

  it('the work → break → work chain notifies at every boundary', () => {
    renderTimer();
    act(() => {
      timer.clearHistory();
      timer.setIsRunning(true);
    });

    completeCurrentPhase(); // work completes → short break
    expect(sounds).toHaveLength(1);
    expect(timer.mode).toBe('short');
    expect(timer.isRunning).toBe(true); // autoStartBreaks

    completeCurrentPhase(); // short break completes → work (not auto-started)
    expect(sounds).toHaveLength(2);
    expect(timer.mode).toBe('work');
    expect(timer.isRunning).toBe(false); // autoStartWork default off

    expect(timer.history.map((entry) => entry.mode)).toEqual(['short', 'work']);
    expect(timer.history[0]).toMatchObject({ mode: 'short', duration: 5 });
    expect(timer.history[1]).toMatchObject({ mode: 'work', duration: 25 });
  });

  it('Sound Config drives the notification tone and level', () => {
    renderTimer();

    act(() => {
      timer.updateSettings({ soundType: 'digital', soundVolume: 100 });
    });
    act(() => {
      timer.playSound(); // fresh closure after the settings commit
    });
    expect(sounds).toHaveLength(1);
    expect(sounds[0].type).toBe('triangle');
    expect(sounds[0].frequency).toBe(880);
    expect(sounds[0].gainStart).toBeCloseTo(0.4); // digital base 0.4 × 100 %
    expect(sounds[0].rampEnd).toBeCloseTo(0.4);

    act(() => {
      timer.updateSettings({ soundType: 'retro', soundVolume: 25 });
    });
    act(() => {
      timer.playSound();
    });
    expect(sounds).toHaveLength(2);
    expect(sounds[1].type).toBe('sawtooth');
    expect(sounds[1].frequency).toBe(440);
    expect(sounds[1].gainStart).toBeCloseTo(0.075); // 0.3 × 25 %
    expect(sounds[1].rampEnd).toBeCloseTo(0.6);
  });
});
