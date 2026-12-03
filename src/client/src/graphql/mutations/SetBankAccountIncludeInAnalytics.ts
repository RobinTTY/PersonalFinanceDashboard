import { graphql } from '@graphql-types/gql';

export const SetBankAccountIncludeInAnalytics = graphql(`
  mutation SetBankAccountIncludeInAnalytics($bankAccountId: UUID!, $includeInAnalytics: Boolean!) {
    setBankAccountIncludeInAnalytics(
      input: { bankAccountId: $bankAccountId, includeInAnalytics: $includeInAnalytics }
    ) {
      bankAccount {
        id
        includeInAnalytics
      }
      errors {
        ... on Error {
          message
        }
      }
    }
  }
`);
