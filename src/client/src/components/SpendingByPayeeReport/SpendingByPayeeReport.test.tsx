import { MockLink } from '@apollo/client/testing';
import { MockedProvider } from '@apollo/client/testing/react';
import { GetPayeeTransactions } from '@graphql-queries/GetPayeeTransactions';
import { GetSpendingByPayee } from '@graphql-queries/GetSpendingByPayee';
import type { GetPayeeTransactionsQuery, GetSpendingByPayeeQuery } from '@graphql-types/graphql';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { formatMoney } from '@utility';
import * as echarts from 'echarts/core';
import { MantineProvider } from '@mantine/core';
import { createCache } from '@/graphql/cache';
import type { Wire } from '@/mocks/wire';
import { SpendingByPayeeReport } from './SpendingByPayeeReport';
import { periodDays } from './utility/spendingByPayee';

vi.mock('echarts/core', () => ({
  use: vi.fn(),
  init: vi.fn(() => ({
    setOption: vi.fn(),
    on: vi.fn(),
    dispatchAction: vi.fn(),
    resize: vi.fn(),
    dispose: vi.fn(),
  })),
}));

type Spending = Wire<GetSpendingByPayeeQuery>['spendingByPayee'];

function series(currency: string, payees: [string | null, number][]): Spending[number] {
  return {
    __typename: 'SpendingByPayee',
    currency,
    total: payees.reduce((sum, [, amount]) => sum + amount, 0),
    payees: payees.map(([payee, amount]) => ({
      __typename: 'PayeeSpending',
      payee,
      amount,
      transactionCount: 1,
    })),
  };
}

function spendingResponse(spendingByPayee: Spending): MockLink.MockedResponse {
  const data: Wire<GetSpendingByPayeeQuery> = { spendingByPayee };
  return {
    request: { query: GetSpendingByPayee, variables: periodDays('thisYear', new Date()) },
    result: { data },
  };
}

/** A page of `GetPayeeTransactions`, followed by another one if there is an `endCursor`. */
function transactionsPage(
  transactions: [id: string, description: string][],
  endCursor: string | null
): Wire<GetPayeeTransactionsQuery> {
  return {
    payeeTransactions: {
      __typename: 'PayeeTransactionsConnection',
      pageInfo: { __typename: 'PageInfo', hasNextPage: endCursor != null, endCursor },
      edges: transactions.map(([id, description]) => ({
        __typename: 'PayeeTransactionsEdge',
        node: {
          __typename: 'Transaction',
          id,
          valueDate: '2026-03-02T00:00:00.000Z',
          bookingDate: '2026-03-02T00:00:00.000Z',
          amount: -15,
          currency: 'EUR',
          description,
          bankAccount: { __typename: 'BankAccount', id: 'account-1', name: 'Checking' },
        },
      })),
    },
  };
}

function renderReport(mocks: MockLink.MockedResponse[]) {
  return render(
    <MockedProvider mocks={mocks} cache={createCache()}>
      <MantineProvider env="test">
        <SpendingByPayeeReport />
      </MantineProvider>
    </MockedProvider>
  );
}

describe('SpendingByPayeeReport', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('shows the spending of each payee', async () => {
    renderReport([
      spendingResponse([
        series('EUR', [
          ['REWE', 30],
          [null, 10],
        ]),
      ]),
    ]);

    expect(await screen.findByText('Total spending')).toBeInTheDocument();
    expect(screen.getByText(formatMoney(40, 'EUR'))).toBeInTheDocument();
    expect(screen.getByText('REWE')).toBeInTheDocument();
    expect(screen.getByText(formatMoney(30, 'EUR'))).toBeInTheDocument();
    expect(screen.getByText('No payee')).toBeInTheDocument();
  });

  it('folds the smallest payees until all are shown', async () => {
    const payees = Array.from({ length: 12 }, (_, index): [string, number] => [
      `Payee ${index + 1}`,
      100 - index,
    ]);
    renderReport([spendingResponse([series('EUR', payees)])]);

    expect(await screen.findByText('Other payees')).toBeInTheDocument();
    expect(screen.queryByText('Payee 12')).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Show all 12 payees' }));

    expect(screen.getByText('Payee 12')).toBeInTheDocument();
    expect(screen.queryByText('Other payees')).not.toBeInTheDocument();
  });

  it('shows the transactions of a picked payee, page by page', async () => {
    // The end of the list is always in view, so every page loads
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(private callback: IntersectionObserverCallback) {}
        observe(target: Element) {
          this.callback(
            [{ isIntersecting: true, target } as IntersectionObserverEntry],
            this as unknown as IntersectionObserver
          );
        }
        unobserve() {}
        disconnect() {}
      }
    );
    const variables = { ...periodDays('thisYear', new Date()), currency: 'EUR', payee: 'REWE' };
    renderReport([
      spendingResponse([series('EUR', [['REWE', 30]])]),
      {
        request: { query: GetPayeeTransactions, variables: { ...variables, first: 50 } },
        result: { data: transactionsPage([['transaction-1', 'Groceries']], 'cursor-1') },
      },
      {
        request: {
          query: GetPayeeTransactions,
          variables: { ...variables, first: 50, after: 'cursor-1' },
        },
        result: { data: transactionsPage([['transaction-2', 'Bread']], null) },
      },
    ]);

    await userEvent.click(await screen.findByRole('button', { name: 'REWE' }));

    const drawer = await screen.findByRole('dialog', { name: 'REWE' });
    expect(await within(drawer).findByText('Groceries')).toBeInTheDocument();
    expect(await within(drawer).findByText('Bread')).toBeInTheDocument();
    expect(within(drawer).getAllByText('Checking')).toHaveLength(2);
    // The total sums the amounts of all pages
    const total = within(drawer).getByRole('row', { name: /Total/ });
    expect(within(total).getByText(formatMoney(30, 'EUR'))).toBeInTheDocument();
  });

  it('says when a picked payee has no transactions left', async () => {
    renderReport([
      spendingResponse([series('EUR', [['REWE', 30]])]),
      {
        request: {
          query: GetPayeeTransactions,
          variables: {
            ...periodDays('thisYear', new Date()),
            currency: 'EUR',
            payee: 'REWE',
            first: 50,
          },
        },
        result: { data: transactionsPage([], null) },
      },
    ]);

    await userEvent.click(await screen.findByRole('button', { name: 'REWE' }));

    const drawer = await screen.findByRole('dialog');
    expect(await within(drawer).findByText('No transactions')).toBeInTheDocument();
    expect(within(drawer).queryByRole('table')).not.toBeInTheDocument();
    // The count of the report would contradict the empty list
    expect(within(drawer).queryByText(/\d+ transactions? ·/)).not.toBeInTheDocument();
  });

  it('shows the folded payees when "Other payees" is picked', async () => {
    const payees = Array.from({ length: 12 }, (_, index): [string, number] => [
      `Payee ${index + 1}`,
      100 - index,
    ]);
    renderReport([spendingResponse([series('EUR', payees)])]);

    await userEvent.click(await screen.findByRole('button', { name: 'Other payees' }));

    expect(screen.getByText('Payee 12')).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('keeps emphasizing a slice while moving between its rows', async () => {
    const payees = Array.from({ length: 12 }, (_, index): [string, number] => [
      `Payee ${index + 1}`,
      100 - index,
    ]);
    renderReport([spendingResponse([series('EUR', payees)])]);
    await userEvent.click(await screen.findByRole('button', { name: 'Show all 12 payees' }));
    const chart = vi.mocked(echarts.init).mock.results.at(-1)?.value;
    chart.dispatchAction.mockClear();

    // Payees 8 to 12 are folded into the last slice, "Other payees"
    await userEvent.hover(screen.getByRole('button', { name: 'Payee 8' }));
    await userEvent.hover(screen.getByRole('button', { name: 'Payee 9' }));

    expect(chart.dispatchAction.mock.calls).toEqual([
      [{ type: 'downplay', seriesIndex: 0 }],
      [{ type: 'highlight', seriesIndex: 0, dataIndex: 7 }],
    ]);
  });

  it('keeps emphasizing the slice of a picked payee until its transactions are closed', async () => {
    const payees = Array.from({ length: 12 }, (_, index): [string, number] => [
      `Payee ${index + 1}`,
      100 - index,
    ]);
    const transactions = (payee: string): MockLink.MockedResponse => ({
      request: {
        query: GetPayeeTransactions,
        variables: { ...periodDays('thisYear', new Date()), currency: 'EUR', payee, first: 50 },
      },
      result: { data: transactionsPage([], null) },
    });
    renderReport([
      spendingResponse([series('EUR', payees)]),
      transactions('Payee 3'),
      transactions('Payee 10'),
    ]);
    await userEvent.click(await screen.findByRole('button', { name: 'Show all 12 payees' }));
    const chart = vi.mocked(echarts.init).mock.results.at(-1)?.value;
    const lastAction = () => chart.dispatchAction.mock.calls.at(-1)?.[0];

    for (const [payee, slice] of [
      ['Payee 3', 2],
      // Payee 10 is folded into the last slice, "Other payees"
      ['Payee 10', 7],
    ] as const) {
      const row = screen.getByRole('button', { name: payee });
      await userEvent.click(row);
      await screen.findByRole('dialog');
      await userEvent.unhover(row);

      expect(lastAction()).toEqual({ type: 'highlight', seriesIndex: 0, dataIndex: slice });

      await userEvent.keyboard('{Escape}');
      await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());

      expect(lastAction()).toEqual({ type: 'downplay', seriesIndex: 0 });
    }
  });

  it('shows one currency at a time', async () => {
    renderReport([
      spendingResponse([series('EUR', [['REWE', 30]]), series('USD', [['Hotel', 99]])]),
    ]);

    expect(await screen.findByText('REWE')).toBeInTheDocument();
    expect(screen.queryByText('Hotel')).not.toBeInTheDocument();

    await userEvent.click(screen.getByText('USD'));

    expect(screen.getByText('Hotel')).toBeInTheDocument();
  });

  it('says when nothing was spent', async () => {
    renderReport([spendingResponse([])]);

    expect(await screen.findByText('No money was spent in this period.')).toBeInTheDocument();
  });

  it('shows why the spending could not be loaded', async () => {
    renderReport([
      {
        request: { query: GetSpendingByPayee, variables: periodDays('thisYear', new Date()) },
        error: new Error('Server unavailable'),
      },
    ]);

    expect(await screen.findByText('Failed to load spending')).toBeInTheDocument();
    expect(screen.getByText('Server unavailable')).toBeInTheDocument();
  });
});
