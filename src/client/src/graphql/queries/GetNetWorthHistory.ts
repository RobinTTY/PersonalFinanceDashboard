import { graphql } from '@graphql-types/gql';

export const GetNetWorthHistory = graphql(`
  query GetNetWorthHistory {
    bankAccounts(first: 50, where: { includeInAnalytics: { eq: true } }) {
      nodes {
        id
        syncStatus {
          state
        }
      }
    }
    netWorthHistory {
      currency
      points {
        date
        value
      }
    }
  }
`);
