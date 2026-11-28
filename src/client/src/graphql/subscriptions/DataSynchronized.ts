import { graphql } from '@graphql-types/gql';

export const DataSynchronized = graphql(`
  subscription DataSynchronized {
    dataSynchronized {
      completedAt
    }
  }
`);
