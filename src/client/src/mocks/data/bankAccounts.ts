// Fixture captured from the live GraphQL server and de-identified for the public
// repo: owner names, IBANs and authentication links are replaced with placeholders;
// balances, dates, amounts and public bank metadata are kept for realism. Regenerate
// by re-querying the backend and re-applying the same placeholder substitutions.

import { SyncState, type GetBankAccountsQuery } from '@graphql-types/graphql';

const HOUR = 60 * 60 * 1000;

const upToDate = {
  __typename: 'SyncStatus',
  state: SyncState.UpToDate,
  lastSuccessfulSync: new Date(Date.now() - 2 * HOUR),
  lastError: null,
  nextRetry: null,
} as const;

export const bankAccountsData = {
  bankAccounts: {
    __typename: 'BankAccountsConnection',
    nodes: [
      {
        __typename: 'BankAccount',
        id: '56ea92c0-c578-41fd-ba27-836dfc90ae06',
        iban: 'DE89370400440532013000',
        name: 'C24 Gemeinschaftskonto',
        balance: 92.3,
        currency: 'EUR',
        includeInAnalytics: true,
        associatedInstitution: {
          __typename: 'BankingInstitution',
          name: 'C24',
          logoUri: 'https://cdn-logos.gocardless.com/ais/C24_DEFFDEFF.png',
        },
        syncStatus: upToDate,
      },
      {
        __typename: 'BankAccount',
        id: '588946a8-da08-471b-b944-4890a2ce6281',
        iban: null,
        name: 'C24 PocketZINS Smart',
        balance: 0.0,
        currency: 'EUR',
        includeInAnalytics: true,
        associatedInstitution: {
          __typename: 'BankingInstitution',
          name: 'C24',
          logoUri: 'https://cdn-logos.gocardless.com/ais/C24_DEFFDEFF.png',
        },
        syncStatus: upToDate,
      },
      {
        __typename: 'BankAccount',
        id: '097c2685-71b1-48a3-8161-937f2ddec43f',
        iban: 'DE89370400440532013001',
        name: 'C24 Smartkonto',
        balance: 346.64,
        currency: 'EUR',
        includeInAnalytics: true,
        associatedInstitution: {
          __typename: 'BankingInstitution',
          name: 'C24',
          logoUri: 'https://cdn-logos.gocardless.com/ais/C24_DEFFDEFF.png',
        },
        syncStatus: upToDate,
      },
      {
        __typename: 'BankAccount',
        id: 'b45b24fc-2a58-46b9-887d-a3a5820ed30e',
        iban: 'DE89370400440532013002',
        name: 'Girokonto',
        balance: 0.0,
        currency: 'EUR',
        includeInAnalytics: true,
        associatedInstitution: {
          __typename: 'BankingInstitution',
          name: 'Santander',
          logoUri: 'https://cdn-logos.gocardless.com/ais/SANTANDER_PL_CORP_WBKPPLPP.png',
        },
        syncStatus: {
          __typename: 'SyncStatus',
          state: SyncState.Retrying,
          lastSuccessfulSync: new Date(Date.now() - 26 * HOUR),
          lastError: 'Rate limit exceeded. Too many requests',
          nextRetry: new Date(Date.now() + 2 * HOUR),
        },
      },
      {
        __typename: 'BankAccount',
        id: '37a3289e-5949-4870-a13a-f6e7759307b9',
        iban: 'DE63600697100987654321',
        name: 'Checkings',
        balance: 1913.12,
        currency: 'EUR',
        includeInAnalytics: false,
        associatedInstitution: {
          __typename: 'BankingInstitution',
          name: 'Sandbox Finance',
          logoUri: 'https://cdn-logos.gocardless.com/ais/SANDBOXFINANCE_SFIN0000.png',
        },
        syncStatus: upToDate,
      },
    ],
    pageInfo: { __typename: 'PageInfo', hasNextPage: false },
  },
} satisfies GetBankAccountsQuery;
