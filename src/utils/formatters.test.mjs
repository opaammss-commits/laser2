import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  formatDurationFromSeconds,
  formatNumber,
  formatShortToman,
  formatToman,
  getOrderRemaining,
  toPersianDigits,
} from './formatters.ts';

describe('Persian UI formatters', () => {
  it('converts ASCII digits while preserving punctuation and text', () => {
    assert.equal(toPersianDigits('Laser 2.5 / 120W'), 'Laser ۲.۵ / ۱۲۰W');
  });

  it('formats numbers with Persian digits and grouping separators', () => {
    assert.equal(formatNumber(1234567), '۱,۲۳۴,۵۶۷');
    assert.equal(formatNumber(12.5, 1), '۱۲.۵');
  });

  it('renders non-finite numeric values safely', () => {
    assert.equal(formatNumber(Number.NaN), '۰');
    assert.equal(formatNumber(Number.POSITIVE_INFINITY), '۰');
  });

  it('rounds toman amounts to whole toman', () => {
    assert.equal(formatToman(1234.6), '۱,۲۳۵ تومان');
  });

  it('formats short toman values and keeps negative signs', () => {
    assert.equal(formatShortToman(1250000), '۱.۳ م.ت');
    assert.equal(formatShortToman(-2500), '−۳ ه.ت');
    assert.equal(formatShortToman(750), '۷۵۰ ت');
  });

  it('formats positive durations into readable Persian units', () => {
    assert.equal(formatDurationFromSeconds(61), '۱ دقیقه و ۱ ثانیه');
    assert.equal(formatDurationFromSeconds(3600), '۱ ساعت');
    assert.equal(formatDurationFromSeconds(3660), '۱ ساعت و ۱ دقیقه');
  });

  it('normalizes zero, negative, and invalid durations', () => {
    assert.equal(formatDurationFromSeconds(0), '۰ ثانیه');
    assert.equal(formatDurationFromSeconds(-5), '۰ ثانیه');
    assert.equal(formatDurationFromSeconds(Number.NaN), '۰ ثانیه');
  });
});

describe('order balance helper', () => {
  it('returns the outstanding amount', () => {
    assert.equal(getOrderRemaining(1000, 250), 750);
  });

  it('never returns a negative outstanding amount', () => {
    assert.equal(getOrderRemaining(1000, 1200), 0);
  });
});
