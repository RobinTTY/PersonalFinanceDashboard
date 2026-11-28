import type { GetNetWorthHistoryQuery } from '@graphql-types/graphql';

const DAYS = 365;

/** Formats a date like the server's `Date` scalar, e.g. "2026-11-13". */
function toDateScalar(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

// A year of daily balances up to today, trending upwards with some noise
const points = Array.from({ length: DAYS }, (_, index) => {
  const date = new Date();
  date.setDate(date.getDate() - (DAYS - 1 - index));
  const value = 8000 + index * 12 + Math.sin(index / 9) * 600 + Math.sin(index / 2) * 120;
  return {
    __typename: 'NetWorthPoint',
    date: toDateScalar(date),
    value: Math.round(value * 100) / 100,
  };
});

/**
 * The `GetNetWorthHistory` response in the shape the server sends, with dates as strings. Apollo's type policies
 * convert them to `Date`s when the result is read, the cast reconciles that with the generated type.
 */
export const dashboardData = {
  bankAccounts: {
    __typename: 'BankAccountsConnection',
    nodes: [
      {
        __typename: 'BankAccount',
        id: '56ea92c0-c578-41fd-ba27-836dfc90ae06',
        syncStatus: { __typename: 'SyncStatus', state: 'UP_TO_DATE' },
      },
      {
        __typename: 'BankAccount',
        id: 'b45b24fc-2a58-46b9-887d-a3a5820ed30e',
        syncStatus: { __typename: 'SyncStatus', state: 'RETRYING' },
      },
    ],
  },
  netWorthHistory: [{ __typename: 'NetWorthSeries', currency: 'EUR', points }],
} as unknown as GetNetWorthHistoryQuery;
