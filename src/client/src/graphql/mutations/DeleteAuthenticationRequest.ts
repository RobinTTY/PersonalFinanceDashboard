import { graphql } from '@graphql-types/gql';

export const DeleteAuthenticationRequest = graphql(`
  mutation DeleteAuthenticationRequest($authenticationId: UUID!) {
    deleteAuthenticationRequest(input: { authenticationId: $authenticationId }) {
      deleteResponse {
        deletedId
      }
      errors {
        ... on Error {
          message
        }
      }
    }
  }
`);
