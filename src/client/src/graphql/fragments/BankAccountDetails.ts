import { graphql } from '@graphql-types/gql';

export const BankAccountDetails = graphql(`
  fragment BankAccountDetails on BankAccount {
    id
    iban
    name
    description
    accountType
    balance
    currency
    ownerName
    includeInAnalytics
    associatedInstitution {
      name
      bic
      logoUri
    }
  }
`);
