import { describe, expect, it } from 'vitest';
import { formatAvailability, formatInr } from '../lib/utils';

describe('BuyWise Frontend Utilities', () => {
  it('formats INR amounts with Indian numbering system', () => {
    expect(formatInr(77900)).toBe('₹77,900');
    expect(formatInr(118990)).toBe('₹1,18,990');
    expect(formatInr(null)).toBe('—');
  });

  it('maps availability statuses to clear labels', () => {
    expect(formatAvailability('in_stock').label).toBe('In Stock');
    expect(formatAvailability('limited').label).toBe('Limited Stock');
    expect(formatAvailability('out_of_stock').label).toBe('Out of Stock');
    expect(formatAvailability('unknown').label).toBe('Check Store');
  });
});
