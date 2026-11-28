import { graphql } from '@graphql-types/gql';

export const GetSpendingByPayee = graphql(`
  query GetSpendingByPayee($from: Date!, $to: Date!) {
    spendingByPayee(from: $from, to: $to) {
      currency
      total
      payees {
        payee
        amount
        transactionCount
      }
    }
  }
`);
