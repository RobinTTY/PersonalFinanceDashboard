import { dateTypePolicy } from './Date';

type Merge = (existing: unknown, incoming: unknown) => unknown;
const merge = dateTypePolicy.merge as Merge;

describe('dateTypePolicy', () => {
  it('reads dates as the start of the day in the local time zone', () => {
    expect(merge(undefined, '2026-11-13')).toEqual(new Date(2026, 10, 13));
  });

  it('keeps values that were already read', () => {
    const date = new Date(2026, 10, 13);
    expect(merge(undefined, date)).toBe(date);
    expect(merge(undefined, null)).toBeNull();
  });
});
