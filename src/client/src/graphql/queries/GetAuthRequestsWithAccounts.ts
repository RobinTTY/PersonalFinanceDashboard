import { graphql } from '@graphql-types/gql';

export const GetAuthRequestsWithAccounts = graphql(`
  query GetAuthRequestsWithAccounts {
    authenticationRequests {
      ...AuthRequestWithAccounts
    }
  }
`);
