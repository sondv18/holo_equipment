// SPDX-License-Identifier: GPL-3.0-or-later
import { describe, expect, it } from 'vitest';
import { formatMoney, formatNumber, formatQty } from './money.ts';

describe('định dạng số không hiện "-0"', () => {
  it('tiền bằng 0 mang dấu âm hiện 0 ₫', () => {
    expect(formatMoney(-0)).toBe(formatMoney(0));
    expect(formatMoney(-0.4)).toBe(formatMoney(0));
    expect(formatMoney(0 * -1500)).not.toContain('-');
    expect(formatMoney(-1500)).toContain('-');
  });
  it('số và số lượng bằng 0 mang dấu âm hiện 0', () => {
    expect(formatNumber(-0)).toBe('0');
    expect(formatNumber(-0.0001)).toBe('0');
    expect(formatQty(-0)).toBe('0');
    expect(formatQty(-1500)).toBe('-1,5');
  });
});
