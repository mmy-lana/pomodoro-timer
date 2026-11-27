import { describe, expect, it } from 'vitest';
import { formatTime } from './formatTime';

describe('formatTime', () => {
  it('formats a full countdown minute', () => {
    expect(formatTime(1500)).toBe('25:00');
  });

  it('zero-pads minutes and seconds', () => {
    expect(formatTime(0)).toBe('00:00');
    expect(formatTime(5)).toBe('00:05');
    expect(formatTime(60)).toBe('01:00');
    expect(formatTime(65)).toBe('01:05');
    expect(formatTime(300)).toBe('05:00');
  });

  it('formats the audit sample windows exactly', () => {
    expect(formatTime(1494)).toBe('24:54');
    expect(formatTime(1491)).toBe('24:51');
    expect(formatTime(900)).toBe('15:00');
  });
});
