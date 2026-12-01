import { graphql } from '@graphql-types/gql';

export const AuthRequestWithAccounts = graphql(`
  fragment AuthRequestWithAccounts on AuthenticationRequest {
    id
    externalId
    status
    authenticationLink
    createdAt
    accessExpiresAt
    institution {
      id
      name
      bic
      logoUri
      discontinued
    }
    associatedAccounts {
      id
      externalId
      iban
      name
      description
      accountType
      balance
      currency
      ownerName
      includeInAnalytics
      associatedInstitution {
        id
        name
        bic
        logoUri
        discontinued
      }
      syncStatus {
        ...SyncStatusFields
      }
    }
  }
`);
