import type {
  GetPayeeTransactionsQuery,
  GetPayeeTransactionsQueryVariables,
  GetSpendingByPayeeQuery,
} from '@graphql-types/graphql';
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

const accounts = [
  {
    __typename: 'BankAccount' as const,
    id: '56ea92c0-c578-41fd-ba27-836dfc90ae06',
    name: 'C24 Gemeinschaftskonto',
  },
  {
    __typename: 'BankAccount' as const,
    id: '588946a8-da08-471b-b944-4890a2ce6281',
    name: 'C24 PocketZINS Smart',
  },
];

/**
 * The `GetPayeeTransactions` response: the payee's amount split into its number of transactions, spread evenly
 * over the period. The cursors are the transactions' positions.
 */
export function payeeTransactionsData({
  from,
  to,
  payee,
  first,
  after,
}: GetPayeeTransactionsQueryVariables): Wire<GetPayeeTransactionsQuery> {
  const [, amount = 0, transactionCount = 0] =
    payees.find(([name]) => name === (payee ?? null)) ?? [];
  const start = Date.parse(from);
  const step = (Date.parse(to) - start) / transactionCount;
  const cents = Math.round(amount * 100);
  const offset = after ? Number(after) + 1 : 0;
  const pageEnd = Math.min(transactionCount, offset + (first ?? 10));

  const edges = Array.from({ length: pageEnd - offset }, (_, pageIndex) => {
    const index = offset + pageIndex;
    // The first transaction takes the rounding remainder, so they add up to the payee's amount
    const share = Math.floor(cents / transactionCount);
    const amountCents = index === 0 ? cents - share * (transactionCount - 1) : share;
    const date = new Date(start + step * (transactionCount - 1 - index) + step / 2);
    date.setUTCHours(0, 0, 0, 0);
    return {
      __typename: 'PayeeTransactionsEdge' as const,
      node: {
        __typename: 'Transaction' as const,
        id: `${payee ?? 'none'}-${index}`,
        valueDate: date.toISOString(),
        bookingDate: date.toISOString(),
        amount: -amountCents / 100,
        currency: 'EUR',
        description: payee ? `${payee} ${index + 1}` : `Card payment ${index + 1}`,
        bankAccount: accounts[index % accounts.length],
      },
    };
  });

  return {
    payeeTransactions: {
      __typename: 'PayeeTransactionsConnection',
      pageInfo: {
        __typename: 'PageInfo',
        hasNextPage: pageEnd < transactionCount,
        endCursor: pageEnd > offset ? String(pageEnd - 1) : null,
      },
      edges,
    },
  };
}
