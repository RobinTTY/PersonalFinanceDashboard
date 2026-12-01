import { graphql } from '@graphql-types/gql';

export const GetPayeeTransactions = graphql(`
  query GetPayeeTransactions(
    $from: Date!
    $to: Date!
    $currency: String!
    $payee: String
    $first: Int
    $after: String
  ) {
    payeeTransactions(
      from: $from
      to: $to
      currency: $currency
      payee: $payee
      first: $first
      after: $after
    ) {
      pageInfo {
        hasNextPage
        endCursor
      }
      edges {
        node {
          id
          valueDate
          bookingDate
          amount
          currency
          description
          bankAccount {
            id
            name
          }
        }
      }
    }
  }
`);
