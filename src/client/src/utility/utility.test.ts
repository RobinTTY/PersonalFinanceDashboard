import { formatDate } from './formatDate';
import { getInitials } from './getInitials';
import { isNullOrUndefined } from './isNullOrUndefined';

describe('formatDate', () => {
  it('formats dates in the user locale', () => {
    const date = new Date(2026, 10, 13);
    const expected = date.toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });

    expect(formatDate(date)).toBe(expected);
  });

  it('shows a dash without a date', () => {
    expect(formatDate(null)).toBe('—');
    expect(formatDate(undefined)).toBe('—');
  });
});

describe('getInitials', () => {
  it('takes the first letters of the first two words', () => {
    expect(getInitials('deutsche kreditbank berlin')).toBe('DK');
  });

  it('works with a single word', () => {
    expect(getInitials('Sparkasse')).toBe('S');
  });
});

describe('isNullOrUndefined', () => {
  it('is true only for null and undefined', () => {
    expect(isNullOrUndefined(null)).toBe(true);
    expect(isNullOrUndefined(undefined)).toBe(true);
    expect(isNullOrUndefined(0)).toBe(false);
    expect(isNullOrUndefined('')).toBe(false);
  });
});
