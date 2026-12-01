import { FieldMergeFunction, InMemoryCache } from '@apollo/client';
import { scalarTypePolicies } from './types/type-policies';

// Appends the edges of a following page (`after`), so fetchMore grows the list instead of replacing it
const appendEdges: FieldMergeFunction = (existing, incoming, { args }) => {
  if (!existing || !args?.after) {
    return incoming;
  }
  return {
    ...incoming,
    edges: [...(existing.edges ?? []), ...(incoming.edges ?? [])],
  };
};

/**
 * Creates the Apollo cache with the type policies the app relies on.
 */
export function createCache() {
  return new InMemoryCache({
    typePolicies: {
      ...scalarTypePolicies,
      BankAccount: {
        fields: {
          // The sync status has no id, so queries selecting only some of its fields would otherwise replace it
          syncStatus: { merge: true },
        },
      },
      Query: {
        fields: {
          // Cursor pagination: one cache entry per list, first/after/last/before only page through it
          transactionsByAccountId: { keyArgs: ['accountId'], merge: appendEdges },
          payeeTransactions: { keyArgs: ['from', 'to', 'currency', 'payee'], merge: appendEdges },
        },
      },
    },
  });
}
