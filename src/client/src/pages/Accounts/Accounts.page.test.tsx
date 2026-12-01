import { MockLink } from '@apollo/client/testing';
import { MockedProvider } from '@apollo/client/testing/react';
import { BANK_ACCOUNTS_LIMIT, GetBankAccounts } from '@graphql-queries/GetBankAccounts';
import { GetTransactionsByAccountId } from '@graphql-queries/GetTransactionsByAccountId';
import type {
  BankAccountSummaryFragment,
  GetAuthRequestWithAccountsQuery,
  GetBankAccountsQuery,
  GetTransactionsByAccountIdQuery,
} from '@graphql-types/graphql';
import { render, screen } from '@testing-library/react';
import { formatMoney } from '@utility';
import { MantineProvider } from '@mantine/core';
import { pendingAuthStorage } from '@/components/AddAccountModal/pendingAuthStorage';
import { createCache } from '@/graphql/cache';
import { GetAuthRequestWithAccounts } from '@/graphql/queries/GetAuthRequestWithAccounts';
import type { Wire } from '@/mocks/wire';
import { AccountsPage } from './Accounts.page';

const ACCOUNT_ID = 'a1000000-0000-0000-0000-000000000001';
const AUTHENTICATION_ID = 'e1000000-0000-0000-0000-000000000001';

const account: Wire<BankAccountSummaryFragment> = {
  __typename: 'BankAccount',
  id: ACCOUNT_ID,
  iban: null,
  name: 'Girokonto',
  balance: 1234.5,
  currency: 'EUR',
  includeInAnalytics: true,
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

const pendingAuthentication: MockLink.MockedResponse = {
  request: {
    query: GetAuthRequestWithAccounts,
    variables: { authenticationId: AUTHENTICATION_ID },
  },
  result: {
    data: {
      authenticationRequest: {
        __typename: 'AuthenticationRequest',
        id: AUTHENTICATION_ID,
        externalId: 'f1000000-0000-0000-0000-000000000001',
        status: 'PENDING',
        authenticationLink: 'https://localhost/link',
        createdAt: '2026-11-01T00:00:00.000Z',
        accessExpiresAt: '2027-01-30T00:00:00.000Z',
        institution: null,
        associatedAccounts: [],
      },
    } satisfies Wire<GetAuthRequestWithAccountsQuery>,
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

  describe('when returning from the bank', () => {
    const authenticateTitle = { name: 'Authenticate with GoCardless' };

    afterEach(() => {
      localStorage.clear();
    });

    it('continues adding the account', async () => {
      pendingAuthStorage.write({
        authenticationId: AUTHENTICATION_ID,
        authenticationLink: 'https://localhost/link',
      });

      renderPage([accountsResponse([account]), noTransactions, pendingAuthentication]);

      expect(await screen.findByRole('heading', authenticateTitle)).toBeInTheDocument();
      expect(pendingAuthStorage.read()).toBeUndefined();
    });

    it('ignores and removes a stored authentication it cannot read', async () => {
      localStorage.setItem('pendingGoCardlessAuth', '{"authenticationId":');

      renderPage([accountsResponse([account]), noTransactions]);

      expect(await screen.findByText(formatMoney(1234.5, 'EUR'))).toBeInTheDocument();
      expect(screen.queryByRole('heading', authenticateTitle)).not.toBeInTheDocument();
      expect(localStorage.getItem('pendingGoCardlessAuth')).toBeNull();
    });
  });
});
