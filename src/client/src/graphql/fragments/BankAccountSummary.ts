import { graphql } from '@graphql-types/gql';

export const BankAccountSummary = graphql(`
  fragment BankAccountSummary on BankAccount {
    id
    iban
    name
    balance
    currency
    includeInAnalytics
    associatedInstitution {
      name
      logoUri
    }
    syncStatus {
      ...SyncStatusFields
    }
  }
`);
