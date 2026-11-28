import { graphql } from '@graphql-types/gql';

export const GetBankingInstitutions = graphql(`
  query GetBankingInstitutions($countryCode: String, $first: Int) {
    bankingInstitutions(countryCode: $countryCode, first: $first) {
      pageInfo {
        hasNextPage
        hasPreviousPage
        startCursor
        endCursor
      }
      edges {
        node {
          id
          source
          name
          bic
          logoUri
          countries
        }
      }
    }
  }
`);
