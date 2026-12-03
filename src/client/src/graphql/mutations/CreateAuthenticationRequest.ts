import { graphql } from '@graphql-types/gql';

export const CreateAuthenticationRequest = graphql(`
  mutation CreateAuthenticationRequest($institutionId: UUID!, $redirectUri: String!) {
    createAuthenticationRequest(
      input: { institutionId: $institutionId, redirectUri: $redirectUri }
    ) {
      authenticationRequest {
        id
        externalId
        associatedAccounts {
          id
        }
        status
        authenticationLink
      }
      errors {
        ... on Error {
          message
        }
      }
    }
  }
`);
