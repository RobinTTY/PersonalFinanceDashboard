import { gql, TypedDocumentNode } from '@apollo/client';
import { GetNetWorthHistoryQuery } from '../types/graphql';

export const GetNetWorthHistory: TypedDocumentNode<GetNetWorthHistoryQuery> = gql`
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
`;
