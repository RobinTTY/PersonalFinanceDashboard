import { MockLink } from '@apollo/client/testing';
import { MockedProvider } from '@apollo/client/testing/react';
import { GetSpendingByPayee } from '@graphql-queries/GetSpendingByPayee';
import type { GetSpendingByPayeeQuery } from '@graphql-types/graphql';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { formatMoney } from '@utility';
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
