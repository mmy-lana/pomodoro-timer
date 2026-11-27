import React from 'react';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { TimerProvider } from '../context/TimerProvider';
import { useTimer } from '../hooks/useTimer';
import type { TimerContextType } from '../context/TimerContext';
import { HistoryLog } from './HistoryLog';

let timer!: TimerContextType;

const setTimer = (t: TimerContextType) => {
  timer = t;
};

const Probe: React.FC = () => {
  setTimer(useTimer());
  return null;
};

const renderHistory = () =>
  render(
    <TimerProvider>
      <Probe />
      <HistoryLog />
    </TimerProvider>,
  );

afterEach(cleanup);

describe('HistoryLog — audit history/total-focus scenario', () => {
  it('reconciles 50 minutes total focus and clear zeroes totals', () => {
    renderHistory();
    expect(screen.getByText('50 minutes')).toBeTruthy();
    fireEvent.click(screen.getByTitle('Clear History'));
    expect(timer.history).toHaveLength(0);
    expect(screen.getByText('0 minutes')).toBeTruthy();
    expect(screen.getByText('No completed sessions yet.')).toBeTruthy();
  });

  it('counts only work sessions toward total focus', () => {
    renderHistory();
    act(() => {
      timer.addHistoryEntry('short', 5);
    });
    expect(screen.getByText('50 minutes')).toBeTruthy();
    act(() => {
      timer.addHistoryEntry('work', 25);
    });
    expect(screen.getByText('75 minutes')).toBeTruthy();
  });
});
