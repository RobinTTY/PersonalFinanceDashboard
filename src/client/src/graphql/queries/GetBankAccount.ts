import { graphql } from '@graphql-types/gql';

export const GetBankAccount = graphql(`
  query GetBankAccount($accountId: UUID!) {
    bankAccount(accountId: $accountId) {
      ...BankAccountDetails
    }
  }
`);
