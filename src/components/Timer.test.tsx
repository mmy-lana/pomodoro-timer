import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { TimerProvider } from '../context/TimerProvider';
import { Timer } from './Timer';

afterEach(cleanup);

describe('Timer — audit skip-chain & control-label scenarios', () => {
  it('skip cycles phases exactly: 05:00 → 15:00 → 25:00', () => {
    render(
      <TimerProvider>
        <Timer />
      </TimerProvider>,
    );
    expect(screen.getByText('25:00')).toBeTruthy();
    fireEvent.click(screen.getByTitle('Skip Mode'));
    expect(screen.getByText('05:00')).toBeTruthy();
    fireEvent.click(screen.getByTitle('Skip Mode'));
    expect(screen.getByText('15:00')).toBeTruthy();
    fireEvent.click(screen.getByTitle('Skip Mode'));
    expect(screen.getByText('25:00')).toBeTruthy();
  });

  it('start/pause/reset labels track state (button label reset ✓)', () => {
    render(
      <TimerProvider>
        <Timer />
      </TimerProvider>,
    );
    expect(screen.getByTitle('Start')).toBeTruthy();
    fireEvent.click(screen.getByTitle('Start'));
    expect(screen.getByTitle('Pause')).toBeTruthy();
    fireEvent.click(screen.getByTitle('Pause'));
    expect(screen.getByTitle('Start')).toBeTruthy();
    fireEvent.click(screen.getByTitle('Start'));
    fireEvent.click(screen.getByTitle('Reset Timer'));
    expect(screen.getByTitle('Start')).toBeTruthy();
    expect(screen.getByText('25:00')).toBeTruthy();
  });
});
