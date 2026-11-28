import { MockLink } from '@apollo/client/testing';
import { MockedProvider } from '@apollo/client/testing/react';
import { BANK_ACCOUNTS_LIMIT, GetBankAccounts } from '@graphql-queries/GetBankAccounts';
import { GetTransactionsByAccountId } from '@graphql-queries/GetTransactionsByAccountId';
import type {
  BankAccountSummaryFragment,
  GetBankAccountsQuery,
  GetTransactionsByAccountIdQuery,
} from '@graphql-types/graphql';
import { render, screen } from '@testing-library/react';
import { formatMoney } from '@utility';
import { MantineProvider } from '@mantine/core';
import { createCache } from '@/graphql/cache';
import type { Wire } from '@/mocks/wire';
import { AccountsPage } from './Accounts.page';

const ACCOUNT_ID = 'a1000000-0000-0000-0000-000000000001';

const account: Wire<BankAccountSummaryFragment> = {
  __typename: 'BankAccount',
  id: ACCOUNT_ID,
  iban: null,
  name: 'Girokonto',
  balance: 1234.5,
  currency: 'EUR',
  associatedInstitution: null,
  syncStatus: {
    __typename: 'SyncStatus',
    state: 'UP_TO_DATE',
    lastSuccessfulSync: '2026-11-13T10:00:00.000Z',
    lastError: null,
    nextRetry: null,
  },
};

function accountsResponse(
  nodes: Wire<BankAccountSummaryFragment>[],
  hasNextPage = false
): MockLink.MockedResponse {
  const data: Wire<GetBankAccountsQuery> = {
    bankAccounts: {
      __typename: 'BankAccountsConnection',
      nodes,
      pageInfo: { __typename: 'PageInfo', hasNextPage },
    },
  };
  return {
    request: { query: GetBankAccounts, variables: { first: BANK_ACCOUNTS_LIMIT } },
    result: { data },
  };
}

const noTransactions: MockLink.MockedResponse = {
  request: { query: GetTransactionsByAccountId, variables: { accountId: ACCOUNT_ID, first: 50 } },
  result: {
    data: {
      transactionsByAccountId: {
        __typename: 'TransactionsByAccountIdConnection',
        pageInfo: {
          __typename: 'PageInfo',
          hasNextPage: false,
          startCursor: null,
          endCursor: null,
        },
        edges: [],
      },
    } satisfies Wire<GetTransactionsByAccountIdQuery>,
  },
};

function renderPage(mocks: MockLink.MockedResponse[]) {
  return render(
    <MockedProvider mocks={mocks} cache={createCache()}>
      <MantineProvider env="test">
        <AccountsPage />
      </MantineProvider>
    </MockedProvider>
  );
}

describe('AccountsPage', () => {
  it('selects the first account and shows its balance', async () => {
    renderPage([accountsResponse([account]), noTransactions]);

    expect(await screen.findByText(formatMoney(1234.5, 'EUR'))).toBeInTheDocument();
    expect(await screen.findByText('No transactions for this account.')).toBeInTheDocument();
  });

  it('asks to connect an account when there is none', async () => {
    renderPage([accountsResponse([])]);

    expect(
      await screen.findByText('Connect a bank account to view transactions.')
    ).toBeInTheDocument();
  });

  it('says when not all accounts could be loaded', async () => {
    renderPage([accountsResponse([account], true), noTransactions]);

    expect(
      await screen.findByText(`Only the first ${BANK_ACCOUNTS_LIMIT} accounts can be selected.`)
    ).toBeInTheDocument();
  });
});
