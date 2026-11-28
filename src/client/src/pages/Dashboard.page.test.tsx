import { MockLink } from '@apollo/client/testing';
import { MockedProvider } from '@apollo/client/testing/react';
import { GetNetWorthHistory } from '@graphql-queries/GetNetWorthHistory';
import type { GetNetWorthHistoryQuery } from '@graphql-types/graphql';
import { render, screen } from '@testing-library/react';
import { formatMoney } from '@utility';
import { MantineProvider } from '@mantine/core';
import { createCache } from '@/graphql/cache';
import type { Wire } from '@/mocks/wire';
import { DashboardPage } from './Dashboard.page';

vi.mock('echarts/core', () => ({
  use: vi.fn(),
  init: vi.fn(() => ({ setOption: vi.fn(), clear: vi.fn(), resize: vi.fn(), dispose: vi.fn() })),
  graphic: { LinearGradient: class {} },
}));

function historyResponse(
  netWorthHistory: Wire<GetNetWorthHistoryQuery>['netWorthHistory']
): MockLink.MockedResponse {
  const data: Wire<GetNetWorthHistoryQuery> = {
    bankAccounts: {
      __typename: 'BankAccountsConnection',
      nodes: [
        {
          __typename: 'BankAccount',
          id: 'a1000000-0000-0000-0000-000000000001',
          syncStatus: { __typename: 'SyncStatus', state: 'UP_TO_DATE' },
        },
      ],
    },
    netWorthHistory,
  };
  return { request: { query: GetNetWorthHistory }, result: { data } };
}

function renderPage(mocks: MockLink.MockedResponse[]) {
  return render(
    <MockedProvider mocks={mocks} cache={createCache()}>
      <MantineProvider env="test">
        <DashboardPage />
      </MantineProvider>
    </MockedProvider>
  );
}

describe('DashboardPage', () => {
  it('shows the current net worth', async () => {
    renderPage([
      historyResponse([
        {
          __typename: 'NetWorthSeries',
          currency: 'EUR',
          points: [
            { __typename: 'NetWorthPoint', date: '2026-11-12', value: 900 },
            { __typename: 'NetWorthPoint', date: '2026-11-13', value: 1000 },
          ],
        },
      ]),
    ]);

    expect(await screen.findByText(formatMoney(1000, 'EUR'))).toBeInTheDocument();
  });

  it('asks to connect an account when there is no history', async () => {
    renderPage([historyResponse([])]);

    expect(
      await screen.findByText('Connect a bank account to see your net worth over time.')
    ).toBeInTheDocument();
  });

  it('shows why the net worth could not be loaded', async () => {
    renderPage([
      { request: { query: GetNetWorthHistory }, error: new Error('Server unavailable') },
    ]);

    expect(await screen.findByText('Failed to load net worth')).toBeInTheDocument();
    expect(screen.getByText('Server unavailable')).toBeInTheDocument();
  });
});
