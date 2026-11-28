import { graphql } from '@graphql-types/gql';

export const Transaction = graphql(`
  fragment Transaction on Transaction {
    id
    valueDate
    amount
    payer
    payee
    description
    currency
    status
  }
`);
