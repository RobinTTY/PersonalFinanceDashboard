import { graphql } from '@graphql-types/gql';

/** The most accounts the server returns at once. */
export const BANK_ACCOUNTS_LIMIT = 50;

export const GetBankAccounts = graphql(`
  query GetBankAccounts($first: Int!) {
    bankAccounts(first: $first, where: { includeInAnalytics: { eq: true } }) {
      nodes {
        ...BankAccountSummary
      }
      pageInfo {
        hasNextPage
      }
    }
  }
`);
