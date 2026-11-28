import { graphql } from '@graphql-types/gql';

export const GetAuthenticationRequest = graphql(`
  query GetAuthenticationRequest($authenticationId: UUID!) {
    authenticationRequest(authenticationId: $authenticationId) {
      id
      externalId
      status
      authenticationLink
      associatedAccounts {
        id
      }
    }
  }
`);
