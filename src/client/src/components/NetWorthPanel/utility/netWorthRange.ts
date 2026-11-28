export type RangeKey = '1M' | '3M' | '6M' | '1Y';

/** The combined balance at the end of a day. */
export interface NetWorthPoint {
  date: Date;
  value: number;
}

/** The combined balance of the accounts in one currency over time, one point per day. */
export interface NetWorthSeries {
  currency: string | null;
  points: NetWorthPoint[];
}

/**
 * Number of trailing daily points each range keeps. The series has one point per
 * day, so slicing the last N entries is the same as keeping the last N days. "1Y"
 * (365) covers the whole series the server returns.
 */
const RANGE_DAYS: Record<RangeKey, number> = {
  '1M': 30,
  '3M': 90,
  '6M': 180,
  '1Y': 365,
};

export const RANGE_OPTIONS: { label: string; value: RangeKey }[] = [
  { label: '1M', value: '1M' },
  { label: '3M', value: '3M' },
  { label: '6M', value: '6M' },
  { label: '1Y', value: '1Y' },
];

export const RANGE_LABELS: Record<RangeKey, string> = {
  '1M': 'Past month',
  '3M': 'Past 3 months',
  '6M': 'Past 6 months',
  '1Y': 'Past year',
};

/** Direction of a change, used to pick color and iconography. */
export type ChangeDirection = 'up' | 'down' | 'flat';

export interface NetWorthChange {
  /** The most recent (current) balance. */
  current: number;
  /** Absolute change across the window (current − first). */
  change: number;
  /** Percentage change relative to the first point, or null when it is zero. */
  changePct: number | null;
  direction: ChangeDirection;
}

/**
 * Keeps the most recent `RANGE_DAYS[range]` points of a chronological series; when
 * fewer days exist, the whole series is returned.
 */
export function sliceRange(points: NetWorthPoint[], range: RangeKey): NetWorthPoint[] {
  return points.slice(-RANGE_DAYS[range]);
}

/**
 * Summarizes a series into the current value and its change since the first point.
 * The percentage is relative to |first| so the sign reflects the direction of the
 * change even when the starting balance is negative.
 */
export function computeChange(points: NetWorthPoint[]): NetWorthChange {
  if (points.length === 0) {
    return { current: 0, change: 0, changePct: null, direction: 'flat' };
  }

  const current = points[points.length - 1].value;
  const first = points[0].value;
  const change = round2(current - first);
  const changePct = first !== 0 ? round2((change / Math.abs(first)) * 100) : null;
  const direction: ChangeDirection = change > 0 ? 'up' : change < 0 ? 'down' : 'flat';

  return { current, change, changePct, direction };
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}
