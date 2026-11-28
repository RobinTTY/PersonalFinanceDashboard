import { graphql } from '@graphql-types/gql';

export const SyncStatusFields = graphql(`
  fragment SyncStatusFields on SyncStatus {
    state
    lastSuccessfulSync
    lastError
    nextRetry
  }
`);
