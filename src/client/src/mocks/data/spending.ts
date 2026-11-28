import type { GetSpendingByPayeeQuery } from '@graphql-types/graphql';
import type { Wire } from '../wire';

const payees: [string | null, number, number][] = [
  ['Hausverwaltung Schmidt', 9600, 12],
  ['Scalable Capital', 7890, 11],
  ['Kaufland', 3694.81, 58],
  ['Trading 212', 1700, 4],
  ['IKEA', 1627.35, 6],
  ['Stadtwerke', 1608.02, 12],
  ['REWE', 1214.12, 41],
  ['Airbnb', 1212.6, 2],
  ['Bauhaus', 989.04, 7],
  ['Deutsche Bahn', 742.3, 14],
  ['Amazon', 655.47, 23],
  [null, 310.5, 5],
  ['Netflix', 155.88, 12],
  ['Spotify', 131.88, 12],
  ['dm-drogerie markt', 128.42, 9],
  ['Shell', 96.1, 3],
  ['Bäckerei Müller', 54.2, 18],
];

/** The `GetSpendingByPayee` response, the same for every period. */
export const spendingData = {
  spendingByPayee: [
    {
      __typename: 'SpendingByPayee',
      currency: 'EUR',
      total: Math.round(payees.reduce((sum, [, amount]) => sum + amount, 0) * 100) / 100,
      payees: payees.map(([payee, amount, transactionCount]) => ({
        __typename: 'PayeeSpending' as const,
        payee,
        amount,
        transactionCount,
      })),
    },
  ],
} satisfies Wire<GetSpendingByPayeeQuery>;
