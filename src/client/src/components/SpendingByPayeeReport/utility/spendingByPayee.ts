import { toDateScalar } from '@utility';

export type PeriodKey = 'thisMonth' | 'lastMonth' | 'thisYear' | 'pastYear';

export const PERIOD_OPTIONS: { label: string; value: PeriodKey }[] = [
  { label: 'This month', value: 'thisMonth' },
  { label: 'Last month', value: 'lastMonth' },
  { label: 'This year', value: 'thisYear' },
  { label: '12 months', value: 'pastYear' },
];

/** The money spent on one payee. */
export interface PayeeSpending {
  payee: string | null;
  amount: number;
  transactionCount: number;
}

/** A row of the report: a payee, or the payees folded into "Other". */
export interface PayeeRow extends PayeeSpending {
  /** The number of payees folded into the row, 0 for a single payee. */
  otherPayees: number;
}

/** The first and last day of a period, formatted like the server's `Date` scalar. */
export interface Period {
  from: string;
  to: string;
}

/**
 * Gets the days of a period, up to and including `today`.
 */
export function periodDays(period: PeriodKey, today: Date): Period {
  const year = today.getFullYear();
  const month = today.getMonth();
  switch (period) {
    case 'thisMonth':
      return { from: toDateScalar(new Date(year, month, 1)), to: toDateScalar(today) };
    case 'lastMonth':
      // Day 0 of a month is the last day of the month before
      return {
        from: toDateScalar(new Date(year, month - 1, 1)),
        to: toDateScalar(new Date(year, month, 0)),
      };
    case 'thisYear':
      return { from: toDateScalar(new Date(year, 0, 1)), to: toDateScalar(today) };
    case 'pastYear':
      return {
        from: toDateScalar(new Date(year - 1, month, today.getDate() + 1)),
        to: toDateScalar(today),
      };
  }
}

/**
 * Formats the days of a period as a range in the user's locale, e.g. "Jan 1 – Nov 29, 2026".
 */
export function formatPeriod({ from, to }: Period): string {
  return new Intl.DateTimeFormat(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).formatRange(fromDateScalar(from), fromDateScalar(to));
}

/**
 * Keeps the `limit` largest payees and folds the rest into a single "Other" row, which comes last. The payees
 * are expected to be sorted, the largest amount first.
 */
export function foldPayees(payees: PayeeSpending[], limit: number): PayeeRow[] {
  const rows = payees.map((payee) => ({ ...payee, otherPayees: 0 }));
  // Folding a single payee would only hide its name
  if (payees.length <= limit + 1) {
    return rows;
  }

  const rest = payees.slice(limit);
  return [
    ...rows.slice(0, limit),
    {
      payee: null,
      amount: rest.reduce((sum, payee) => sum + payee.amount, 0),
      transactionCount: rest.reduce((sum, payee) => sum + payee.transactionCount, 0),
      otherPayees: rest.length,
    },
  ];
}

/** Identifies a row among the others. The server trims payee names, so the keys of the other rows can't be one. */
export function rowKey(row: PayeeRow): string {
  if (row.otherPayees > 0) {
    return ' other';
  }
  return row.payee ?? ' none';
}

/** Names the payee of a row. */
export function rowName(row: PayeeRow): string {
  if (row.otherPayees > 0) {
    return 'Other payees';
  }
  return row.payee ?? 'No payee';
}

/**
 * Formats the share of an amount in a total as a whole percentage, e.g. "24%", or "<1%" for a share that would
 * otherwise read as nothing.
 */
export function formatShare(amount: number, total: number): string {
  const format = new Intl.NumberFormat(undefined, { style: 'percent', maximumFractionDigits: 0 });
  const share = total === 0 ? 0 : amount / total;
  return share > 0 && share < 0.005 ? `<${format.format(0.01)}` : format.format(share);
}

// A day without a time is read as UTC by `new Date()`, which is the day before west of UTC
function fromDateScalar(date: string): Date {
  const [year, month, day] = date.split('-').map(Number);
  return new Date(year, month - 1, day);
}

/** Prefixes a noun with a count, e.g. "1 payee" or "3 payees". */
export function pluralize(count: number, noun: string): string {
  return `${count} ${noun}${count === 1 ? '' : 's'}`;
}
