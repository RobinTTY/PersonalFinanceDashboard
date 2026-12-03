import { CodegenConfig } from '@graphql-codegen/cli';

/**
 * Default codegen configuration for a TypeScript project using Apollo Client.
 * See: https://www.apollographql.com/docs/react/development-testing/graphql-codegen
 */
const config: CodegenConfig = {
  overwrite: true,
  // Exported from the server with `npm run graphql-schema-export`
  schema: 'src/graphql/schema.graphql',
  // Tests may define documents that aren't part of the schema
  documents: ['src/**/*.{ts,tsx}', '!src/**/*.test.{ts,tsx}', '!src/graphql/types/**'],
  ignoreNoDocuments: true,
  hooks: { afterAllFileWrite: ['prettier --write'] },
  generates: {
    // `graphql()` returns the documents typed with their result and variables
    'src/graphql/types/': {
      preset: 'client',
      presetConfig: {
        // Components read the fields of the fragments they're passed directly
        fragmentMasking: false,
      },
      config: {
        avoidOptionals: {
          /**
           * Use `null` for nullable fields instead of optionals
           */
          field: true,
          /**
           * Allow nullable input fields to remain unspecified
           */
          inputValue: false,
        },
        /**
         * Use `unknown` instead of `any` for non-configured scalars
         */
        defaultScalarType: 'unknown',
        /**
         * Always includes `__typename` fields
         */
        nonOptionalTypename: true,
        /**
         * Apollo Client doesn't add the `__typename` field to root types so
         * don't generate a type for the `__typename` for root operation types.
         */
        skipTypeNameForRoot: true,
        /**
         * Map custom scalars to their TypeScript runtime equivalents
         */
        scalars: {
          // Variables aren't read through the type policies, and a `Date` would be sent with its time
          Date: { input: 'string', output: 'Date' },
          DateTime: 'Date',
          Decimal: 'number',
          URL: 'string',
          UUID: 'string',
        },
      },
    },
    'src/graphql/types/type-policies.ts': {
      plugins: ['@homebound/graphql-typescript-scalar-type-policies'],
      config: {
        scalars: {
          Date: 'Date',
          DateTime: 'Date',
        },
        scalarTypePolicies: {
          Date: '../type-policies/Date.js#dateTypePolicy',
          DateTime: '../type-policies/DateTime.js#dateTimeTypePolicy',
        },
      },
    },
  },
};

export default config;
