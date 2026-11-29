import {
  foldPayees,
  formatPeriod,
  formatShare,
  PayeeSpending,
  periodDays,
} from './spendingByPayee';

function payee(name: string, amount: number, transactionCount = 1): PayeeSpending {
  return { payee: name, amount, transactionCount };
}

describe('periodDays', () => {
  const today = new Date(2026, 2, 15);

  it.each([
    ['thisMonth', '2026-03-01', '2026-03-15'],
    ['lastMonth', '2026-02-01', '2026-02-28'],
    ['thisYear', '2026-01-01', '2026-03-15'],
    ['pastYear', '2025-03-16', '2026-03-15'],
  ] as const)('gets the days of %s', (period, from, to) => {
    expect(periodDays(period, today)).toEqual({ from, to });
  });

  it('gets last month across the turn of the year', () => {
    expect(periodDays('lastMonth', new Date(2026, 0, 10))).toEqual({
      from: '2025-12-01',
      to: '2025-12-31',
    });
  });
});

describe('foldPayees', () => {
  it('folds the payees past the limit into one row', () => {
    const rows = foldPayees([payee('A', 30, 1), payee('B', 20, 2), payee('C', 10, 3)], 1);

    expect(rows).toEqual([
      { payee: 'A', amount: 30, transactionCount: 1, otherPayees: 0 },
      { payee: null, amount: 30, transactionCount: 5, otherPayees: 2 },
    ]);
  });

  it("doesn't fold a single payee", () => {
    const rows = foldPayees([payee('A', 30), payee('B', 20)], 1);

    expect(rows.map((row) => row.payee)).toEqual(['A', 'B']);
    expect(rows.every((row) => row.otherPayees === 0)).toBe(true);
  });
});

describe('formatShare', () => {
  it('formats the share as a whole percentage', () => {
    expect(formatShare(1, 4)).toBe(
      new Intl.NumberFormat(undefined, { style: 'percent' }).format(0.25)
    );
  });

  it('marks a share that would round to nothing', () => {
    expect(formatShare(1, 1000)).toMatch(/^</);
  });
});

describe('formatPeriod', () => {
  it('formats the days as a range in the local time zone', () => {
    const expected = new Intl.DateTimeFormat(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).formatRange(new Date(2026, 0, 1), new Date(2026, 10, 29));

    expect(formatPeriod({ from: '2026-01-01', to: '2026-11-29' })).toBe(expected);
  });
});
