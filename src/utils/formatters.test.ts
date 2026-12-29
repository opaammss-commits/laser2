import { describe, expect, it } from 'vitest';
import {
  formatDurationFromSeconds,
  formatNumber,
  formatShortToman,
  formatToman,
  getOrderRemaining,
  toPersianDigits,
} from './formatters';

describe('Persian UI formatters', () => {
  it('converts ASCII digits while preserving punctuation and text', () => {
    expect(toPersianDigits('Laser 2.5 / 120W')).toBe('Laser ۲.۵ / ۱۲۰W');
  });

  it('formats numbers with Persian digits and grouping separators', () => {
    expect(formatNumber(1234567)).toBe('۱,۲۳۴,۵۶۷');
    expect(formatNumber(12.5, 1)).toBe('۱۲.۵');
  });

  it('renders non-finite numeric values safely', () => {
    expect(formatNumber(Number.NaN)).toBe('۰');
    expect(formatNumber(Number.POSITIVE_INFINITY)).toBe('۰');
  });

  it('rounds toman amounts to whole toman', () => {
    expect(formatToman(1234.6)).toBe('۱,۲۳۵ تومان');
  });

  it('formats short toman values and keeps negative signs', () => {
    expect(formatShortToman(1250000)).toBe('۱.۳ م.ت');
    expect(formatShortToman(-2500)).toBe('−۳ ه.ت');
    expect(formatShortToman(750)).toBe('۷۵۰ ت');
  });

  it('formats positive durations into readable Persian units', () => {
    expect(formatDurationFromSeconds(61)).toBe('۱ دقیقه و ۱ ثانیه');
    expect(formatDurationFromSeconds(3600)).toBe('۱ ساعت');
    expect(formatDurationFromSeconds(3660)).toBe('۱ ساعت و ۱ دقیقه');
  });

  it('normalizes zero, negative, and invalid durations', () => {
    expect(formatDurationFromSeconds(0)).toBe('۰ ثانیه');
    expect(formatDurationFromSeconds(-5)).toBe('۰ ثانیه');
    expect(formatDurationFromSeconds(Number.NaN)).toBe('۰ ثانیه');
  });
});

describe('order balance helper', () => {
  it('returns the outstanding amount', () => {
    expect(getOrderRemaining(1000, 250)).toBe(750);
  });

  it('never returns a negative outstanding amount', () => {
    expect(getOrderRemaining(1000, 1200)).toBe(0);
  });
});
