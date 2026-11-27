import React from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { TimerProvider } from '../context/TimerProvider';
import { useTimer } from '../hooks/useTimer';
import type { TimerContextType } from '../context/TimerContext';
import { Settings } from './Settings';
import { formatTime } from '../utils/formatTime';

let timer!: TimerContextType;

const setTimer = (t: TimerContextType) => {
  timer = t;
};

const Probe: React.FC = () => {
  setTimer(useTimer());
  return null;
};

afterEach(cleanup);

describe('Settings — audit clamp scenario', () => {
  it('accepts work=1 (→ 01:00) and clamps out-of-range 0 / 200 back', () => {
    render(
      <TimerProvider>
        <Probe />
        <Settings />
      </TimerProvider>,
    );
    const work = screen.getByLabelText('Work duration (minutes)');

    fireEvent.change(work, { target: { value: '1' } });
    expect(timer.settings.workTime).toBe(1);
    expect(formatTime(timer.timeLeft)).toBe('01:00');

    fireEvent.change(work, { target: { value: '0' } });
    expect(timer.settings.workTime).toBe(1); // out of range → clamped back
    fireEvent.change(work, { target: { value: '200' } });
    expect(timer.settings.workTime).toBe(1); // out of range → clamped back
    expect(formatTime(timer.timeLeft)).toBe('01:00');
  });
});
