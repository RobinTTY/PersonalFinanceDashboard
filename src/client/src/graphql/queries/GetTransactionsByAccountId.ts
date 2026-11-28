import { graphql } from '@graphql-types/gql';

export const GetTransactionsByAccountId = graphql(`
  query GetTransactionsByAccountId(
    $accountId: UUID!
    $first: Int
    $after: String
    $last: Int
    $before: String
  ) {
    transactionsByAccountId(
      accountId: $accountId
      first: $first
      after: $after
      last: $last
      before: $before
    ) {
      pageInfo {
        hasNextPage
        startCursor
        endCursor
      }
      edges {
        node {
          ...Transaction
        }
      }
    }
  }
`);
