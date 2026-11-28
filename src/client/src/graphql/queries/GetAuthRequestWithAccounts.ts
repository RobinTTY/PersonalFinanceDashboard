import { graphql } from '@graphql-types/gql';

export const GetAuthRequestWithAccounts = graphql(`
  query GetAuthRequestWithAccounts($authenticationId: UUID!) {
    # Retrieves the request from the bank and, once access was granted, its accounts
    authenticationRequest(authenticationId: $authenticationId, refresh: true) {
      ...AuthRequestWithAccounts
    }
  }
`);
