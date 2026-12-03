/* eslint-disable */
import { TypedDocumentNode as DocumentNode } from '@graphql-typed-document-node/core';
import * as types from './graphql';

/**
 * Map of all GraphQL operations in the project.
 *
 * This map has several performance disadvantages:
 * 1. It is not tree-shakeable, so it will include all operations in the project.
 * 2. It is not minifiable, so the string of a GraphQL query will be multiple times inside the bundle.
 * 3. It does not support dead code elimination, so it will add unused operations.
 *
 * Therefore it is highly recommended to use the babel or swc plugin for production.
 * Learn more about it here: https://the-guild.dev/graphql/codegen/plugins/presets/preset-client#reducing-bundle-size
 */
type Documents = {
  '\n  fragment AuthRequestWithAccounts on AuthenticationRequest {\n    id\n    externalId\n    status\n    authenticationLink\n    createdAt\n    accessExpiresAt\n    institution {\n      id\n      name\n      bic\n      logoUri\n      discontinued\n    }\n    associatedAccounts {\n      id\n      externalId\n      iban\n      name\n      description\n      accountType\n      balance\n      currency\n      ownerName\n      includeInAnalytics\n      associatedInstitution {\n        id\n        name\n        bic\n        logoUri\n        discontinued\n      }\n      syncStatus {\n        ...SyncStatusFields\n      }\n    }\n  }\n': typeof types.AuthRequestWithAccountsFragmentDoc;
  '\n  fragment BankAccountDetails on BankAccount {\n    id\n    iban\n    name\n    description\n    accountType\n    balance\n    currency\n    ownerName\n    includeInAnalytics\n    associatedInstitution {\n      name\n      bic\n      logoUri\n    }\n  }\n': typeof types.BankAccountDetailsFragmentDoc;
  '\n  fragment BankAccountSummary on BankAccount {\n    id\n    iban\n    name\n    balance\n    currency\n    includeInAnalytics\n    associatedInstitution {\n      name\n      logoUri\n    }\n    syncStatus {\n      ...SyncStatusFields\n    }\n  }\n': typeof types.BankAccountSummaryFragmentDoc;
  '\n  fragment SyncStatusFields on SyncStatus {\n    state\n    lastSuccessfulSync\n    lastError\n    nextRetry\n  }\n': typeof types.SyncStatusFieldsFragmentDoc;
  '\n  fragment Transaction on Transaction {\n    id\n    date\n    amount\n    payer\n    payee\n    description\n    currency\n    status\n  }\n': typeof types.TransactionFragmentDoc;
  '\n  mutation CreateAuthenticationRequest($institutionId: UUID!, $redirectUri: String!) {\n    createAuthenticationRequest(\n      input: { institutionId: $institutionId, redirectUri: $redirectUri }\n    ) {\n      authenticationRequest {\n        id\n        externalId\n        associatedAccounts {\n          id\n        }\n        status\n        authenticationLink\n      }\n      errors {\n        ... on Error {\n          message\n        }\n      }\n    }\n  }\n': typeof types.CreateAuthenticationRequestDocument;
  '\n  mutation DeleteAuthenticationRequest($authenticationId: UUID!) {\n    deleteAuthenticationRequest(input: { authenticationId: $authenticationId }) {\n      deleteResponse {\n        deletedId\n      }\n      errors {\n        ... on Error {\n          message\n        }\n      }\n    }\n  }\n': typeof types.DeleteAuthenticationRequestDocument;
  '\n  mutation SetBankAccountIncludeInAnalytics($bankAccountId: UUID!, $includeInAnalytics: Boolean!) {\n    setBankAccountIncludeInAnalytics(\n      input: { bankAccountId: $bankAccountId, includeInAnalytics: $includeInAnalytics }\n    ) {\n      bankAccount {\n        id\n        includeInAnalytics\n      }\n      errors {\n        ... on Error {\n          message\n        }\n      }\n    }\n  }\n': typeof types.SetBankAccountIncludeInAnalyticsDocument;
  '\n  query GetAuthRequestWithAccounts($authenticationId: UUID!) {\n    # Retrieves the request from the bank and, once access was granted, its accounts\n    authenticationRequest(authenticationId: $authenticationId, refresh: true) {\n      ...AuthRequestWithAccounts\n    }\n  }\n': typeof types.GetAuthRequestWithAccountsDocument;
  '\n  query GetAuthRequestsWithAccounts {\n    authenticationRequests {\n      ...AuthRequestWithAccounts\n    }\n  }\n': typeof types.GetAuthRequestsWithAccountsDocument;
  '\n  query GetAuthenticationRequest($authenticationId: UUID!) {\n    authenticationRequest(authenticationId: $authenticationId) {\n      id\n      externalId\n      status\n      authenticationLink\n      associatedAccounts {\n        id\n      }\n    }\n  }\n': typeof types.GetAuthenticationRequestDocument;
  '\n  query GetBankAccount($accountId: UUID!) {\n    bankAccount(accountId: $accountId) {\n      ...BankAccountDetails\n    }\n  }\n': typeof types.GetBankAccountDocument;
  '\n  query GetBankAccounts($first: Int!) {\n    bankAccounts(first: $first) {\n      nodes {\n        ...BankAccountSummary\n      }\n      pageInfo {\n        hasNextPage\n      }\n    }\n  }\n': typeof types.GetBankAccountsDocument;
  '\n  query GetBankingInstitutions($countryCode: String, $first: Int) {\n    bankingInstitutions(countryCode: $countryCode, first: $first) {\n      pageInfo {\n        hasNextPage\n        hasPreviousPage\n        startCursor\n        endCursor\n      }\n      edges {\n        node {\n          id\n          source\n          name\n          bic\n          logoUri\n          countries\n        }\n      }\n    }\n  }\n': typeof types.GetBankingInstitutionsDocument;
  '\n  query GetNetWorthHistory {\n    bankAccounts(first: 50, where: { includeInAnalytics: { eq: true } }) {\n      nodes {\n        id\n        syncStatus {\n          state\n        }\n      }\n    }\n    netWorthHistory {\n      currency\n      points {\n        date\n        value\n      }\n    }\n  }\n': typeof types.GetNetWorthHistoryDocument;
  '\n  query GetPayeeTransactions(\n    $from: Date!\n    $to: Date!\n    $currency: String!\n    $payee: String\n    $first: Int\n    $after: String\n  ) {\n    payeeTransactions(\n      from: $from\n      to: $to\n      currency: $currency\n      payee: $payee\n      first: $first\n      after: $after\n    ) {\n      pageInfo {\n        hasNextPage\n        endCursor\n      }\n      edges {\n        node {\n          id\n          date\n          amount\n          currency\n          description\n          bankAccount {\n            id\n            name\n          }\n        }\n      }\n    }\n  }\n': typeof types.GetPayeeTransactionsDocument;
  '\n  query GetSpendingByPayee($from: Date!, $to: Date!) {\n    spendingByPayee(from: $from, to: $to) {\n      currency\n      total\n      payees {\n        payee\n        amount\n        transactionCount\n      }\n    }\n  }\n': typeof types.GetSpendingByPayeeDocument;
  '\n  query GetTransactionsByAccountId(\n    $accountId: UUID!\n    $first: Int\n    $after: String\n    $last: Int\n    $before: String\n  ) {\n    transactionsByAccountId(\n      accountId: $accountId\n      first: $first\n      after: $after\n      last: $last\n      before: $before\n    ) {\n      pageInfo {\n        hasNextPage\n        startCursor\n        endCursor\n      }\n      edges {\n        node {\n          ...Transaction\n        }\n      }\n    }\n  }\n': typeof types.GetTransactionsByAccountIdDocument;
  '\n  subscription DataSynchronized {\n    dataSynchronized {\n      completedAt\n    }\n  }\n': typeof types.DataSynchronizedDocument;
};
const documents: Documents = {
  '\n  fragment AuthRequestWithAccounts on AuthenticationRequest {\n    id\n    externalId\n    status\n    authenticationLink\n    createdAt\n    accessExpiresAt\n    institution {\n      id\n      name\n      bic\n      logoUri\n      discontinued\n    }\n    associatedAccounts {\n      id\n      externalId\n      iban\n      name\n      description\n      accountType\n      balance\n      currency\n      ownerName\n      includeInAnalytics\n      associatedInstitution {\n        id\n        name\n        bic\n        logoUri\n        discontinued\n      }\n      syncStatus {\n        ...SyncStatusFields\n      }\n    }\n  }\n':
    types.AuthRequestWithAccountsFragmentDoc,
  '\n  fragment BankAccountDetails on BankAccount {\n    id\n    iban\n    name\n    description\n    accountType\n    balance\n    currency\n    ownerName\n    includeInAnalytics\n    associatedInstitution {\n      name\n      bic\n      logoUri\n    }\n  }\n':
    types.BankAccountDetailsFragmentDoc,
  '\n  fragment BankAccountSummary on BankAccount {\n    id\n    iban\n    name\n    balance\n    currency\n    includeInAnalytics\n    associatedInstitution {\n      name\n      logoUri\n    }\n    syncStatus {\n      ...SyncStatusFields\n    }\n  }\n':
    types.BankAccountSummaryFragmentDoc,
  '\n  fragment SyncStatusFields on SyncStatus {\n    state\n    lastSuccessfulSync\n    lastError\n    nextRetry\n  }\n':
    types.SyncStatusFieldsFragmentDoc,
  '\n  fragment Transaction on Transaction {\n    id\n    date\n    amount\n    payer\n    payee\n    description\n    currency\n    status\n  }\n':
    types.TransactionFragmentDoc,
  '\n  mutation CreateAuthenticationRequest($institutionId: UUID!, $redirectUri: String!) {\n    createAuthenticationRequest(\n      input: { institutionId: $institutionId, redirectUri: $redirectUri }\n    ) {\n      authenticationRequest {\n        id\n        externalId\n        associatedAccounts {\n          id\n        }\n        status\n        authenticationLink\n      }\n      errors {\n        ... on Error {\n          message\n        }\n      }\n    }\n  }\n':
    types.CreateAuthenticationRequestDocument,
  '\n  mutation DeleteAuthenticationRequest($authenticationId: UUID!) {\n    deleteAuthenticationRequest(input: { authenticationId: $authenticationId }) {\n      deleteResponse {\n        deletedId\n      }\n      errors {\n        ... on Error {\n          message\n        }\n      }\n    }\n  }\n':
    types.DeleteAuthenticationRequestDocument,
  '\n  mutation SetBankAccountIncludeInAnalytics($bankAccountId: UUID!, $includeInAnalytics: Boolean!) {\n    setBankAccountIncludeInAnalytics(\n      input: { bankAccountId: $bankAccountId, includeInAnalytics: $includeInAnalytics }\n    ) {\n      bankAccount {\n        id\n        includeInAnalytics\n      }\n      errors {\n        ... on Error {\n          message\n        }\n      }\n    }\n  }\n':
    types.SetBankAccountIncludeInAnalyticsDocument,
  '\n  query GetAuthRequestWithAccounts($authenticationId: UUID!) {\n    # Retrieves the request from the bank and, once access was granted, its accounts\n    authenticationRequest(authenticationId: $authenticationId, refresh: true) {\n      ...AuthRequestWithAccounts\n    }\n  }\n':
    types.GetAuthRequestWithAccountsDocument,
  '\n  query GetAuthRequestsWithAccounts {\n    authenticationRequests {\n      ...AuthRequestWithAccounts\n    }\n  }\n':
    types.GetAuthRequestsWithAccountsDocument,
  '\n  query GetAuthenticationRequest($authenticationId: UUID!) {\n    authenticationRequest(authenticationId: $authenticationId) {\n      id\n      externalId\n      status\n      authenticationLink\n      associatedAccounts {\n        id\n      }\n    }\n  }\n':
    types.GetAuthenticationRequestDocument,
  '\n  query GetBankAccount($accountId: UUID!) {\n    bankAccount(accountId: $accountId) {\n      ...BankAccountDetails\n    }\n  }\n':
    types.GetBankAccountDocument,
  '\n  query GetBankAccounts($first: Int!) {\n    bankAccounts(first: $first) {\n      nodes {\n        ...BankAccountSummary\n      }\n      pageInfo {\n        hasNextPage\n      }\n    }\n  }\n':
    types.GetBankAccountsDocument,
  '\n  query GetBankingInstitutions($countryCode: String, $first: Int) {\n    bankingInstitutions(countryCode: $countryCode, first: $first) {\n      pageInfo {\n        hasNextPage\n        hasPreviousPage\n        startCursor\n        endCursor\n      }\n      edges {\n        node {\n          id\n          source\n          name\n          bic\n          logoUri\n          countries\n        }\n      }\n    }\n  }\n':
    types.GetBankingInstitutionsDocument,
  '\n  query GetNetWorthHistory {\n    bankAccounts(first: 50, where: { includeInAnalytics: { eq: true } }) {\n      nodes {\n        id\n        syncStatus {\n          state\n        }\n      }\n    }\n    netWorthHistory {\n      currency\n      points {\n        date\n        value\n      }\n    }\n  }\n':
    types.GetNetWorthHistoryDocument,
  '\n  query GetPayeeTransactions(\n    $from: Date!\n    $to: Date!\n    $currency: String!\n    $payee: String\n    $first: Int\n    $after: String\n  ) {\n    payeeTransactions(\n      from: $from\n      to: $to\n      currency: $currency\n      payee: $payee\n      first: $first\n      after: $after\n    ) {\n      pageInfo {\n        hasNextPage\n        endCursor\n      }\n      edges {\n        node {\n          id\n          date\n          amount\n          currency\n          description\n          bankAccount {\n            id\n            name\n          }\n        }\n      }\n    }\n  }\n':
    types.GetPayeeTransactionsDocument,
  '\n  query GetSpendingByPayee($from: Date!, $to: Date!) {\n    spendingByPayee(from: $from, to: $to) {\n      currency\n      total\n      payees {\n        payee\n        amount\n        transactionCount\n      }\n    }\n  }\n':
    types.GetSpendingByPayeeDocument,
  '\n  query GetTransactionsByAccountId(\n    $accountId: UUID!\n    $first: Int\n    $after: String\n    $last: Int\n    $before: String\n  ) {\n    transactionsByAccountId(\n      accountId: $accountId\n      first: $first\n      after: $after\n      last: $last\n      before: $before\n    ) {\n      pageInfo {\n        hasNextPage\n        startCursor\n        endCursor\n      }\n      edges {\n        node {\n          ...Transaction\n        }\n      }\n    }\n  }\n':
    types.GetTransactionsByAccountIdDocument,
  '\n  subscription DataSynchronized {\n    dataSynchronized {\n      completedAt\n    }\n  }\n':
    types.DataSynchronizedDocument,
};

/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 *
 *
 * @example
 * ```ts
 * const query = graphql(`query GetUser($id: ID!) { user(id: $id) { name } }`);
 * ```
 *
 * The query argument is unknown!
 * Please regenerate the types.
 */
export function graphql(source: string): unknown;

/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: '\n  fragment AuthRequestWithAccounts on AuthenticationRequest {\n    id\n    externalId\n    status\n    authenticationLink\n    createdAt\n    accessExpiresAt\n    institution {\n      id\n      name\n      bic\n      logoUri\n      discontinued\n    }\n    associatedAccounts {\n      id\n      externalId\n      iban\n      name\n      description\n      accountType\n      balance\n      currency\n      ownerName\n      includeInAnalytics\n      associatedInstitution {\n        id\n        name\n        bic\n        logoUri\n        discontinued\n      }\n      syncStatus {\n        ...SyncStatusFields\n      }\n    }\n  }\n'
): (typeof documents)['\n  fragment AuthRequestWithAccounts on AuthenticationRequest {\n    id\n    externalId\n    status\n    authenticationLink\n    createdAt\n    accessExpiresAt\n    institution {\n      id\n      name\n      bic\n      logoUri\n      discontinued\n    }\n    associatedAccounts {\n      id\n      externalId\n      iban\n      name\n      description\n      accountType\n      balance\n      currency\n      ownerName\n      includeInAnalytics\n      associatedInstitution {\n        id\n        name\n        bic\n        logoUri\n        discontinued\n      }\n      syncStatus {\n        ...SyncStatusFields\n      }\n    }\n  }\n'];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: '\n  fragment BankAccountDetails on BankAccount {\n    id\n    iban\n    name\n    description\n    accountType\n    balance\n    currency\n    ownerName\n    includeInAnalytics\n    associatedInstitution {\n      name\n      bic\n      logoUri\n    }\n  }\n'
): (typeof documents)['\n  fragment BankAccountDetails on BankAccount {\n    id\n    iban\n    name\n    description\n    accountType\n    balance\n    currency\n    ownerName\n    includeInAnalytics\n    associatedInstitution {\n      name\n      bic\n      logoUri\n    }\n  }\n'];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: '\n  fragment BankAccountSummary on BankAccount {\n    id\n    iban\n    name\n    balance\n    currency\n    includeInAnalytics\n    associatedInstitution {\n      name\n      logoUri\n    }\n    syncStatus {\n      ...SyncStatusFields\n    }\n  }\n'
): (typeof documents)['\n  fragment BankAccountSummary on BankAccount {\n    id\n    iban\n    name\n    balance\n    currency\n    includeInAnalytics\n    associatedInstitution {\n      name\n      logoUri\n    }\n    syncStatus {\n      ...SyncStatusFields\n    }\n  }\n'];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: '\n  fragment SyncStatusFields on SyncStatus {\n    state\n    lastSuccessfulSync\n    lastError\n    nextRetry\n  }\n'
): (typeof documents)['\n  fragment SyncStatusFields on SyncStatus {\n    state\n    lastSuccessfulSync\n    lastError\n    nextRetry\n  }\n'];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: '\n  fragment Transaction on Transaction {\n    id\n    date\n    amount\n    payer\n    payee\n    description\n    currency\n    status\n  }\n'
): (typeof documents)['\n  fragment Transaction on Transaction {\n    id\n    date\n    amount\n    payer\n    payee\n    description\n    currency\n    status\n  }\n'];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: '\n  mutation CreateAuthenticationRequest($institutionId: UUID!, $redirectUri: String!) {\n    createAuthenticationRequest(\n      input: { institutionId: $institutionId, redirectUri: $redirectUri }\n    ) {\n      authenticationRequest {\n        id\n        externalId\n        associatedAccounts {\n          id\n        }\n        status\n        authenticationLink\n      }\n      errors {\n        ... on Error {\n          message\n        }\n      }\n    }\n  }\n'
): (typeof documents)['\n  mutation CreateAuthenticationRequest($institutionId: UUID!, $redirectUri: String!) {\n    createAuthenticationRequest(\n      input: { institutionId: $institutionId, redirectUri: $redirectUri }\n    ) {\n      authenticationRequest {\n        id\n        externalId\n        associatedAccounts {\n          id\n        }\n        status\n        authenticationLink\n      }\n      errors {\n        ... on Error {\n          message\n        }\n      }\n    }\n  }\n'];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: '\n  mutation DeleteAuthenticationRequest($authenticationId: UUID!) {\n    deleteAuthenticationRequest(input: { authenticationId: $authenticationId }) {\n      deleteResponse {\n        deletedId\n      }\n      errors {\n        ... on Error {\n          message\n        }\n      }\n    }\n  }\n'
): (typeof documents)['\n  mutation DeleteAuthenticationRequest($authenticationId: UUID!) {\n    deleteAuthenticationRequest(input: { authenticationId: $authenticationId }) {\n      deleteResponse {\n        deletedId\n      }\n      errors {\n        ... on Error {\n          message\n        }\n      }\n    }\n  }\n'];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: '\n  mutation SetBankAccountIncludeInAnalytics($bankAccountId: UUID!, $includeInAnalytics: Boolean!) {\n    setBankAccountIncludeInAnalytics(\n      input: { bankAccountId: $bankAccountId, includeInAnalytics: $includeInAnalytics }\n    ) {\n      bankAccount {\n        id\n        includeInAnalytics\n      }\n      errors {\n        ... on Error {\n          message\n        }\n      }\n    }\n  }\n'
): (typeof documents)['\n  mutation SetBankAccountIncludeInAnalytics($bankAccountId: UUID!, $includeInAnalytics: Boolean!) {\n    setBankAccountIncludeInAnalytics(\n      input: { bankAccountId: $bankAccountId, includeInAnalytics: $includeInAnalytics }\n    ) {\n      bankAccount {\n        id\n        includeInAnalytics\n      }\n      errors {\n        ... on Error {\n          message\n        }\n      }\n    }\n  }\n'];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: '\n  query GetAuthRequestWithAccounts($authenticationId: UUID!) {\n    # Retrieves the request from the bank and, once access was granted, its accounts\n    authenticationRequest(authenticationId: $authenticationId, refresh: true) {\n      ...AuthRequestWithAccounts\n    }\n  }\n'
): (typeof documents)['\n  query GetAuthRequestWithAccounts($authenticationId: UUID!) {\n    # Retrieves the request from the bank and, once access was granted, its accounts\n    authenticationRequest(authenticationId: $authenticationId, refresh: true) {\n      ...AuthRequestWithAccounts\n    }\n  }\n'];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: '\n  query GetAuthRequestsWithAccounts {\n    authenticationRequests {\n      ...AuthRequestWithAccounts\n    }\n  }\n'
): (typeof documents)['\n  query GetAuthRequestsWithAccounts {\n    authenticationRequests {\n      ...AuthRequestWithAccounts\n    }\n  }\n'];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: '\n  query GetAuthenticationRequest($authenticationId: UUID!) {\n    authenticationRequest(authenticationId: $authenticationId) {\n      id\n      externalId\n      status\n      authenticationLink\n      associatedAccounts {\n        id\n      }\n    }\n  }\n'
): (typeof documents)['\n  query GetAuthenticationRequest($authenticationId: UUID!) {\n    authenticationRequest(authenticationId: $authenticationId) {\n      id\n      externalId\n      status\n      authenticationLink\n      associatedAccounts {\n        id\n      }\n    }\n  }\n'];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: '\n  query GetBankAccount($accountId: UUID!) {\n    bankAccount(accountId: $accountId) {\n      ...BankAccountDetails\n    }\n  }\n'
): (typeof documents)['\n  query GetBankAccount($accountId: UUID!) {\n    bankAccount(accountId: $accountId) {\n      ...BankAccountDetails\n    }\n  }\n'];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: '\n  query GetBankAccounts($first: Int!) {\n    bankAccounts(first: $first) {\n      nodes {\n        ...BankAccountSummary\n      }\n      pageInfo {\n        hasNextPage\n      }\n    }\n  }\n'
): (typeof documents)['\n  query GetBankAccounts($first: Int!) {\n    bankAccounts(first: $first) {\n      nodes {\n        ...BankAccountSummary\n      }\n      pageInfo {\n        hasNextPage\n      }\n    }\n  }\n'];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: '\n  query GetBankingInstitutions($countryCode: String, $first: Int) {\n    bankingInstitutions(countryCode: $countryCode, first: $first) {\n      pageInfo {\n        hasNextPage\n        hasPreviousPage\n        startCursor\n        endCursor\n      }\n      edges {\n        node {\n          id\n          source\n          name\n          bic\n          logoUri\n          countries\n        }\n      }\n    }\n  }\n'
): (typeof documents)['\n  query GetBankingInstitutions($countryCode: String, $first: Int) {\n    bankingInstitutions(countryCode: $countryCode, first: $first) {\n      pageInfo {\n        hasNextPage\n        hasPreviousPage\n        startCursor\n        endCursor\n      }\n      edges {\n        node {\n          id\n          source\n          name\n          bic\n          logoUri\n          countries\n        }\n      }\n    }\n  }\n'];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: '\n  query GetNetWorthHistory {\n    bankAccounts(first: 50, where: { includeInAnalytics: { eq: true } }) {\n      nodes {\n        id\n        syncStatus {\n          state\n        }\n      }\n    }\n    netWorthHistory {\n      currency\n      points {\n        date\n        value\n      }\n    }\n  }\n'
): (typeof documents)['\n  query GetNetWorthHistory {\n    bankAccounts(first: 50, where: { includeInAnalytics: { eq: true } }) {\n      nodes {\n        id\n        syncStatus {\n          state\n        }\n      }\n    }\n    netWorthHistory {\n      currency\n      points {\n        date\n        value\n      }\n    }\n  }\n'];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: '\n  query GetPayeeTransactions(\n    $from: Date!\n    $to: Date!\n    $currency: String!\n    $payee: String\n    $first: Int\n    $after: String\n  ) {\n    payeeTransactions(\n      from: $from\n      to: $to\n      currency: $currency\n      payee: $payee\n      first: $first\n      after: $after\n    ) {\n      pageInfo {\n        hasNextPage\n        endCursor\n      }\n      edges {\n        node {\n          id\n          date\n          amount\n          currency\n          description\n          bankAccount {\n            id\n            name\n          }\n        }\n      }\n    }\n  }\n'
): (typeof documents)['\n  query GetPayeeTransactions(\n    $from: Date!\n    $to: Date!\n    $currency: String!\n    $payee: String\n    $first: Int\n    $after: String\n  ) {\n    payeeTransactions(\n      from: $from\n      to: $to\n      currency: $currency\n      payee: $payee\n      first: $first\n      after: $after\n    ) {\n      pageInfo {\n        hasNextPage\n        endCursor\n      }\n      edges {\n        node {\n          id\n          date\n          amount\n          currency\n          description\n          bankAccount {\n            id\n            name\n          }\n        }\n      }\n    }\n  }\n'];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: '\n  query GetSpendingByPayee($from: Date!, $to: Date!) {\n    spendingByPayee(from: $from, to: $to) {\n      currency\n      total\n      payees {\n        payee\n        amount\n        transactionCount\n      }\n    }\n  }\n'
): (typeof documents)['\n  query GetSpendingByPayee($from: Date!, $to: Date!) {\n    spendingByPayee(from: $from, to: $to) {\n      currency\n      total\n      payees {\n        payee\n        amount\n        transactionCount\n      }\n    }\n  }\n'];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: '\n  query GetTransactionsByAccountId(\n    $accountId: UUID!\n    $first: Int\n    $after: String\n    $last: Int\n    $before: String\n  ) {\n    transactionsByAccountId(\n      accountId: $accountId\n      first: $first\n      after: $after\n      last: $last\n      before: $before\n    ) {\n      pageInfo {\n        hasNextPage\n        startCursor\n        endCursor\n      }\n      edges {\n        node {\n          ...Transaction\n        }\n      }\n    }\n  }\n'
): (typeof documents)['\n  query GetTransactionsByAccountId(\n    $accountId: UUID!\n    $first: Int\n    $after: String\n    $last: Int\n    $before: String\n  ) {\n    transactionsByAccountId(\n      accountId: $accountId\n      first: $first\n      after: $after\n      last: $last\n      before: $before\n    ) {\n      pageInfo {\n        hasNextPage\n        startCursor\n        endCursor\n      }\n      edges {\n        node {\n          ...Transaction\n        }\n      }\n    }\n  }\n'];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: '\n  subscription DataSynchronized {\n    dataSynchronized {\n      completedAt\n    }\n  }\n'
): (typeof documents)['\n  subscription DataSynchronized {\n    dataSynchronized {\n      completedAt\n    }\n  }\n'];

export function graphql(source: string) {
  return (documents as any)[source] ?? {};
}

export type DocumentType<TDocumentNode extends DocumentNode<any, any>> =
  TDocumentNode extends DocumentNode<infer TType, any> ? TType : never;
