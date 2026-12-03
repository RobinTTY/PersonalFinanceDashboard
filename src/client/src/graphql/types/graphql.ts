/* eslint-disable */
import { TypedDocumentNode as DocumentNode } from '@graphql-typed-document-node/core';
export type Maybe<T> = T | null;
export type InputMaybe<T> = T | null | undefined;
export type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
export type MakeOptional<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]?: Maybe<T[SubKey]> };
export type MakeMaybe<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]: Maybe<T[SubKey]> };
export type MakeEmpty<T extends { [key: string]: unknown }, K extends keyof T> = { [_ in K]?: never };
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
/** All built-in and custom scalars, mapped to their actual values */
export type Scalars = {
  ID: { input: string; output: string; }
  String: { input: string; output: string; }
  Boolean: { input: boolean; output: boolean; }
  Int: { input: number; output: number; }
  Float: { input: number; output: number; }
  /** The `Date` scalar represents an ISO-8601 compliant date type. */
  Date: { input: string; output: Date; }
  /** The `DateTime` scalar represents an ISO-8601 compliant date time type. */
  DateTime: { input: Date; output: Date; }
  /** The `Decimal` scalar type represents a decimal floating-point number. */
  Decimal: { input: number; output: number; }
  URL: { input: unknown; output: unknown; }
  UUID: { input: unknown; output: unknown; }
};

export type AuthenticationRequest = {
  __typename: 'AuthenticationRequest';
  /** When the access to the accounts granted by this request expires. */
  accessExpiresAt: Scalars['DateTime']['output'];
  accessValidForDays: Maybe<Scalars['Int']['output']>;
  associatedAccounts: Array<BankAccount>;
  authenticationLink: Scalars['URL']['output'];
  createdAt: Scalars['DateTime']['output'];
  externalId: Maybe<Scalars['String']['output']>;
  id: Maybe<Scalars['UUID']['output']>;
  institution: Maybe<BankingInstitution>;
  source: DataSource;
  status: AuthenticationStatus;
};

export type AuthenticationRequestFilterInput = {
  accessValidForDays?: InputMaybe<IntOperationFilterInput>;
  and?: InputMaybe<Array<AuthenticationRequestFilterInput>>;
  associatedAccounts?: InputMaybe<ListFilterInputTypeOfBankAccountFilterInput>;
  authenticationLink?: InputMaybe<UrlOperationFilterInput>;
  createdAt?: InputMaybe<DateTimeOperationFilterInput>;
  externalId?: InputMaybe<StringOperationFilterInput>;
  id?: InputMaybe<UuidOperationFilterInput>;
  institution?: InputMaybe<BankingInstitutionFilterInput>;
  or?: InputMaybe<Array<AuthenticationRequestFilterInput>>;
  source?: InputMaybe<DataSourceOperationFilterInput>;
  status?: InputMaybe<AuthenticationStatusOperationFilterInput>;
};

/** The requested authentication request doesn't exist. */
export type AuthenticationRequestNotFoundError = Error & {
  __typename: 'AuthenticationRequestNotFoundError';
  /** The id of the authentication request. */
  id: Scalars['UUID']['output'];
  /** Describes the error. */
  message: Scalars['String']['output'];
};

export enum AuthenticationStatus {
  Active = 'ACTIVE',
  Expired = 'EXPIRED',
  Failed = 'FAILED',
  Pending = 'PENDING',
  RequiresUserAction = 'REQUIRES_USER_ACTION',
  Unknown = 'UNKNOWN'
}

export type AuthenticationStatusOperationFilterInput = {
  eq?: InputMaybe<AuthenticationStatus>;
  in?: InputMaybe<Array<AuthenticationStatus>>;
  neq?: InputMaybe<AuthenticationStatus>;
  nin?: InputMaybe<Array<AuthenticationStatus>>;
};

export type BankAccount = {
  __typename: 'BankAccount';
  accountType: Maybe<Scalars['String']['output']>;
  associatedAuthenticationRequests: Array<AuthenticationRequest>;
  associatedInstitution: Maybe<BankingInstitution>;
  balance: Maybe<Scalars['Decimal']['output']>;
  bban: Maybe<Scalars['String']['output']>;
  bic: Maybe<Scalars['String']['output']>;
  currency: Maybe<Scalars['String']['output']>;
  description: Maybe<Scalars['String']['output']>;
  externalId: Maybe<Scalars['String']['output']>;
  iban: Maybe<Scalars['String']['output']>;
  id: Maybe<Scalars['UUID']['output']>;
  includeInAnalytics: Scalars['Boolean']['output'];
  maskedPan: Maybe<Scalars['String']['output']>;
  name: Maybe<Scalars['String']['output']>;
  ownerName: Maybe<Scalars['String']['output']>;
  providerDescription: Maybe<Scalars['String']['output']>;
  providerName: Maybe<Scalars['String']['output']>;
  source: DataSource;
  /** How up to date the account is with the data source it originates from. */
  syncStatus: SyncStatus;
  transactions: Array<Transaction>;
};

export type BankAccountFilterInput = {
  accountType?: InputMaybe<StringOperationFilterInput>;
  and?: InputMaybe<Array<BankAccountFilterInput>>;
  associatedAuthenticationRequests?: InputMaybe<ListFilterInputTypeOfAuthenticationRequestFilterInput>;
  associatedInstitution?: InputMaybe<BankingInstitutionFilterInput>;
  balance?: InputMaybe<DecimalOperationFilterInput>;
  bban?: InputMaybe<StringOperationFilterInput>;
  bic?: InputMaybe<StringOperationFilterInput>;
  currency?: InputMaybe<StringOperationFilterInput>;
  description?: InputMaybe<StringOperationFilterInput>;
  externalId?: InputMaybe<StringOperationFilterInput>;
  iban?: InputMaybe<StringOperationFilterInput>;
  id?: InputMaybe<UuidOperationFilterInput>;
  includeInAnalytics?: InputMaybe<BooleanOperationFilterInput>;
  maskedPan?: InputMaybe<StringOperationFilterInput>;
  name?: InputMaybe<StringOperationFilterInput>;
  or?: InputMaybe<Array<BankAccountFilterInput>>;
  ownerName?: InputMaybe<StringOperationFilterInput>;
  providerDescription?: InputMaybe<StringOperationFilterInput>;
  providerName?: InputMaybe<StringOperationFilterInput>;
  source?: InputMaybe<DataSourceOperationFilterInput>;
  transactions?: InputMaybe<ListFilterInputTypeOfTransactionFilterInput>;
};

/** The requested bank account doesn't exist. */
export type BankAccountNotFoundError = Error & {
  __typename: 'BankAccountNotFoundError';
  /** The id of the bank account. */
  id: Scalars['UUID']['output'];
  /** Describes the error. */
  message: Scalars['String']['output'];
};

/** The bank account can't be deleted while it's synchronized, as the synchronization would recreate it. */
export type BankAccountSynchronizedError = Error & {
  __typename: 'BankAccountSynchronizedError';
  /** The id of the bank account. */
  id: Scalars['UUID']['output'];
  /** Describes the error. */
  message: Scalars['String']['output'];
};

/** A connection to a list of items. */
export type BankAccountsConnection = {
  __typename: 'BankAccountsConnection';
  /** A list of edges. */
  edges: Maybe<Array<BankAccountsEdge>>;
  /** A flattened list of the nodes. */
  nodes: Maybe<Array<BankAccount>>;
  /** Information to aid in pagination. */
  pageInfo: PageInfo;
};

/** An edge in a connection. */
export type BankAccountsEdge = {
  __typename: 'BankAccountsEdge';
  /** A cursor for use in pagination. */
  cursor: Scalars['String']['output'];
  /** The item at the end of the edge. */
  node: BankAccount;
};

/** The request to the bank data provider failed. */
export type BankDataProviderError = Error & {
  __typename: 'BankDataProviderError';
  /** Describes the error, as returned by the data provider. */
  message: Scalars['String']['output'];
};

export type BankingInstitution = {
  __typename: 'BankingInstitution';
  bic: Scalars['String']['output'];
  countries: Array<Scalars['String']['output']>;
  discontinued: Scalars['Boolean']['output'];
  externalId: Maybe<Scalars['String']['output']>;
  id: Maybe<Scalars['UUID']['output']>;
  logoUri: Scalars['URL']['output'];
  name: Scalars['String']['output'];
  source: DataSource;
};

export type BankingInstitutionFilterInput = {
  and?: InputMaybe<Array<BankingInstitutionFilterInput>>;
  bic?: InputMaybe<StringOperationFilterInput>;
  countries?: InputMaybe<ListStringOperationFilterInput>;
  discontinued?: InputMaybe<BooleanOperationFilterInput>;
  externalId?: InputMaybe<StringOperationFilterInput>;
  id?: InputMaybe<UuidOperationFilterInput>;
  logoUri?: InputMaybe<UrlOperationFilterInput>;
  name?: InputMaybe<StringOperationFilterInput>;
  or?: InputMaybe<Array<BankingInstitutionFilterInput>>;
  source?: InputMaybe<DataSourceOperationFilterInput>;
};

/** The requested banking institution doesn't exist. */
export type BankingInstitutionNotFoundError = Error & {
  __typename: 'BankingInstitutionNotFoundError';
  /** The id of the banking institution. */
  id: Scalars['UUID']['output'];
  /** Describes the error. */
  message: Scalars['String']['output'];
};

/** The banking institution can't be deleted, as it's synchronized from a data source. */
export type BankingInstitutionSynchronizedError = Error & {
  __typename: 'BankingInstitutionSynchronizedError';
  /** The id of the banking institution. */
  id: Scalars['UUID']['output'];
  /** Describes the error. */
  message: Scalars['String']['output'];
};

/** A connection to a list of items. */
export type BankingInstitutionsConnection = {
  __typename: 'BankingInstitutionsConnection';
  /** A list of edges. */
  edges: Maybe<Array<BankingInstitutionsEdge>>;
  /** A flattened list of the nodes. */
  nodes: Maybe<Array<BankingInstitution>>;
  /** Information to aid in pagination. */
  pageInfo: PageInfo;
};

/** An edge in a connection. */
export type BankingInstitutionsEdge = {
  __typename: 'BankingInstitutionsEdge';
  /** A cursor for use in pagination. */
  cursor: Scalars['String']['output'];
  /** The item at the end of the edge. */
  node: BankingInstitution;
};

export type BooleanOperationFilterInput = {
  eq?: InputMaybe<Scalars['Boolean']['input']>;
  neq?: InputMaybe<Scalars['Boolean']['input']>;
};

export type CreateAuthenticationRequestError = BankDataProviderError | BankingInstitutionNotFoundError | InstitutionNotConnectableError | InvalidRedirectUriError;

export type CreateAuthenticationRequestInput = {
  /** The id of the institution which the authentication request should be created for. */
  institutionId: Scalars['UUID']['input'];
  /** The URI to redirect to after the authentication is completed. */
  redirectUri: Scalars['String']['input'];
};

export type CreateAuthenticationRequestPayload = {
  __typename: 'CreateAuthenticationRequestPayload';
  authenticationRequest: Maybe<AuthenticationRequest>;
  errors: Maybe<Array<CreateAuthenticationRequestError>>;
};

/** Payload required to create a bank account through the API. */
export type CreateBankAccountInput = {
  /** Specifies the nature, or use, of the account. */
  accountType?: InputMaybe<Scalars['String']['input']>;
  /** The current balance of the account. */
  balance?: InputMaybe<Scalars['Decimal']['input']>;
  /**
   * Basic Bank Account Number represents a country-specific bank account number.
   * This data element is used for payment accounts which have no IBAN.
   */
  bban?: InputMaybe<Scalars['String']['input']>;
  /** The BIC (Business Identifier Code) associated with the account. */
  bic?: InputMaybe<Scalars['String']['input']>;
  /** The currency this account is denominated in. */
  currency?: InputMaybe<Scalars['String']['input']>;
  /** A description of this account. */
  description?: InputMaybe<Scalars['String']['input']>;
  /** The IBAN of the bank account. */
  iban?: InputMaybe<Scalars['String']['input']>;
  /** The name of the account. */
  name: Scalars['String']['input'];
  /** Name of the legal account owner. If there is more than one owner, then two names might be noted here. */
  ownerName?: InputMaybe<Scalars['String']['input']>;
};

export type CreateBankAccountPayload = {
  __typename: 'CreateBankAccountPayload';
  bankAccount: Maybe<BankAccount>;
};

/** Payload required to create a banking institution through the API. */
export type CreateBankingInstitutionInput = {
  /** The Business Identifier Code (BIC) of the institution. */
  bic: Scalars['String']['input'];
  /** The countries the institution operates in. */
  countries: Array<Scalars['String']['input']>;
  /** A Uri for the logo of the institution. */
  logoUri: Scalars['URL']['input'];
  /** The name of the institution. */
  name: Scalars['String']['input'];
};

export type CreateBankingInstitutionPayload = {
  __typename: 'CreateBankingInstitutionPayload';
  bankingInstitution: Maybe<BankingInstitution>;
};

export type CreateTransactionError = BankAccountNotFoundError;

/** Payload required to create a transaction through the API. */
export type CreateTransactionInput = {
  /** The id of the account to which the transaction belongs. */
  accountId: Scalars['UUID']['input'];
  /** The amount being transacted. */
  amount: Scalars['Decimal']['input'];
  /** The category this transaction belongs to. */
  category?: InputMaybe<Scalars['String']['input']>;
  /** The currency the amount is denominated in. */
  currency: Scalars['String']['input'];
  /** What the transaction is for. */
  description?: InputMaybe<Scalars['String']['input']>;
  /** User created notes for this transaction. */
  notes?: InputMaybe<Scalars['String']['input']>;
  /** The name of the party which is owed the money. */
  payee?: InputMaybe<Scalars['String']['input']>;
  /** The name of the party which owes the money. */
  payer?: InputMaybe<Scalars['String']['input']>;
  /** Date at which the transaction amount becomes available to the payee. */
  valueDate?: InputMaybe<Scalars['DateTime']['input']>;
};

export type CreateTransactionPayload = {
  __typename: 'CreateTransactionPayload';
  errors: Maybe<Array<CreateTransactionError>>;
  transaction: Maybe<Transaction>;
};

export enum DataSource {
  GoCardless = 'GO_CARDLESS',
  Manual = 'MANUAL'
}

export type DataSourceOperationFilterInput = {
  eq?: InputMaybe<DataSource>;
  in?: InputMaybe<Array<DataSource>>;
  neq?: InputMaybe<DataSource>;
  nin?: InputMaybe<Array<DataSource>>;
};

/** A synchronization that retrieved data from a data provider. */
export type DataSynchronization = {
  __typename: 'DataSynchronization';
  /** When the synchronization completed. */
  completedAt: Scalars['DateTime']['output'];
};

export type DateTimeOperationFilterInput = {
  eq?: InputMaybe<Scalars['DateTime']['input']>;
  gt?: InputMaybe<Scalars['DateTime']['input']>;
  gte?: InputMaybe<Scalars['DateTime']['input']>;
  in?: InputMaybe<Array<InputMaybe<Scalars['DateTime']['input']>>>;
  lt?: InputMaybe<Scalars['DateTime']['input']>;
  lte?: InputMaybe<Scalars['DateTime']['input']>;
  neq?: InputMaybe<Scalars['DateTime']['input']>;
  ngt?: InputMaybe<Scalars['DateTime']['input']>;
  ngte?: InputMaybe<Scalars['DateTime']['input']>;
  nin?: InputMaybe<Array<InputMaybe<Scalars['DateTime']['input']>>>;
  nlt?: InputMaybe<Scalars['DateTime']['input']>;
  nlte?: InputMaybe<Scalars['DateTime']['input']>;
};

export type DecimalOperationFilterInput = {
  eq?: InputMaybe<Scalars['Decimal']['input']>;
  gt?: InputMaybe<Scalars['Decimal']['input']>;
  gte?: InputMaybe<Scalars['Decimal']['input']>;
  in?: InputMaybe<Array<InputMaybe<Scalars['Decimal']['input']>>>;
  lt?: InputMaybe<Scalars['Decimal']['input']>;
  lte?: InputMaybe<Scalars['Decimal']['input']>;
  neq?: InputMaybe<Scalars['Decimal']['input']>;
  ngt?: InputMaybe<Scalars['Decimal']['input']>;
  ngte?: InputMaybe<Scalars['Decimal']['input']>;
  nin?: InputMaybe<Array<InputMaybe<Scalars['Decimal']['input']>>>;
  nlt?: InputMaybe<Scalars['Decimal']['input']>;
  nlte?: InputMaybe<Scalars['Decimal']['input']>;
};

export type DeleteAuthenticationRequestError = AuthenticationRequestNotFoundError | BankDataProviderError;

export type DeleteAuthenticationRequestInput = {
  /** The id of the authentication request to delete. */
  authenticationId: Scalars['UUID']['input'];
};

export type DeleteAuthenticationRequestPayload = {
  __typename: 'DeleteAuthenticationRequestPayload';
  deleteResponse: Maybe<DeleteResponse>;
  errors: Maybe<Array<DeleteAuthenticationRequestError>>;
};

export type DeleteBankAccountError = BankAccountNotFoundError | BankAccountSynchronizedError;

export type DeleteBankAccountInput = {
  /** The id of the bank account to delete. */
  bankAccountId: Scalars['UUID']['input'];
};

export type DeleteBankAccountPayload = {
  __typename: 'DeleteBankAccountPayload';
  deleteResponse: Maybe<DeleteResponse>;
  errors: Maybe<Array<DeleteBankAccountError>>;
};

export type DeleteBankingInstitutionError = BankingInstitutionNotFoundError | BankingInstitutionSynchronizedError;

export type DeleteBankingInstitutionInput = {
  /** The id of the banking institution to delete. */
  bankingInstitutionId: Scalars['UUID']['input'];
};

export type DeleteBankingInstitutionPayload = {
  __typename: 'DeleteBankingInstitutionPayload';
  deleteResponse: Maybe<DeleteResponse>;
  errors: Maybe<Array<DeleteBankingInstitutionError>>;
};

/** The result of a successful delete mutation. */
export type DeleteResponse = {
  __typename: 'DeleteResponse';
  /** The id of the deleted entity. */
  deletedId: Scalars['UUID']['output'];
};

export type DeleteTransactionError = TransactionNotFoundError | TransactionSynchronizedError;

export type DeleteTransactionInput = {
  /** The id of the transaction to delete. */
  transactionId: Scalars['UUID']['input'];
};

export type DeleteTransactionPayload = {
  __typename: 'DeleteTransactionPayload';
  deleteResponse: Maybe<DeleteResponse>;
  errors: Maybe<Array<DeleteTransactionError>>;
};

export type Error = {
  message: Scalars['String']['output'];
};

/**
 * The institution can't be connected to a bank data provider, e.g. because it was created manually or the
 * provider discontinued it.
 */
export type InstitutionNotConnectableError = Error & {
  __typename: 'InstitutionNotConnectableError';
  /** The id of the institution. */
  institutionId: Scalars['UUID']['output'];
  /** Describes the error. */
  message: Scalars['String']['output'];
};

export type IntOperationFilterInput = {
  eq?: InputMaybe<Scalars['Int']['input']>;
  gt?: InputMaybe<Scalars['Int']['input']>;
  gte?: InputMaybe<Scalars['Int']['input']>;
  in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  lt?: InputMaybe<Scalars['Int']['input']>;
  lte?: InputMaybe<Scalars['Int']['input']>;
  neq?: InputMaybe<Scalars['Int']['input']>;
  ngt?: InputMaybe<Scalars['Int']['input']>;
  ngte?: InputMaybe<Scalars['Int']['input']>;
  nin?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  nlt?: InputMaybe<Scalars['Int']['input']>;
  nlte?: InputMaybe<Scalars['Int']['input']>;
};

/** The provided redirect URI isn't a valid absolute URI. */
export type InvalidRedirectUriError = Error & {
  __typename: 'InvalidRedirectUriError';
  /** Describes the error. */
  message: Scalars['String']['output'];
  /** The provided redirect URI. */
  redirectUri: Scalars['String']['output'];
};

export type ListFilterInputTypeOfAuthenticationRequestFilterInput = {
  all?: InputMaybe<AuthenticationRequestFilterInput>;
  any?: InputMaybe<Scalars['Boolean']['input']>;
  none?: InputMaybe<AuthenticationRequestFilterInput>;
  some?: InputMaybe<AuthenticationRequestFilterInput>;
};

export type ListFilterInputTypeOfBankAccountFilterInput = {
  all?: InputMaybe<BankAccountFilterInput>;
  any?: InputMaybe<Scalars['Boolean']['input']>;
  none?: InputMaybe<BankAccountFilterInput>;
  some?: InputMaybe<BankAccountFilterInput>;
};

export type ListFilterInputTypeOfTransactionFilterInput = {
  all?: InputMaybe<TransactionFilterInput>;
  any?: InputMaybe<Scalars['Boolean']['input']>;
  none?: InputMaybe<TransactionFilterInput>;
  some?: InputMaybe<TransactionFilterInput>;
};

export type ListStringOperationFilterInput = {
  all?: InputMaybe<StringOperationFilterInput>;
  any?: InputMaybe<Scalars['Boolean']['input']>;
  none?: InputMaybe<StringOperationFilterInput>;
  some?: InputMaybe<StringOperationFilterInput>;
};

/** AuthenticationRequest related mutation resolvers. */
export type Mutation = {
  __typename: 'Mutation';
  /** Create a new authentication request for an institution. */
  createAuthenticationRequest: CreateAuthenticationRequestPayload;
  /** Create a new banking account. */
  createBankAccount: CreateBankAccountPayload;
  /** Create a new banking institution. */
  createBankingInstitution: CreateBankingInstitutionPayload;
  /** Create a new transaction. */
  createTransaction: CreateTransactionPayload;
  /** Delete an existing authentication request. */
  deleteAuthenticationRequest: DeleteAuthenticationRequestPayload;
  /**
   * Delete an existing bank account and its transactions. A synchronized account can only be deleted once its
   * bank is disconnected or its access expired, since the synchronization would recreate it.
   */
  deleteBankAccount: DeleteBankAccountPayload;
  /**
   * Delete an existing banking institution that was created manually. Institutions of a data source are
   * synchronized, which would recreate them.
   */
  deleteBankingInstitution: DeleteBankingInstitutionPayload;
  /**
   * Delete an existing transaction. A synchronized transaction can only be deleted once its account is no longer
   * synchronized, since the synchronization would recreate it.
   */
  deleteTransaction: DeleteTransactionPayload;
  /** Sets whether a bank account is included in analytics such as graphs and account views. */
  setBankAccountIncludeInAnalytics: SetBankAccountIncludeInAnalyticsPayload;
  /**
   * Synchronizes authentication request data with third-party data providers.
   *
   *
   * **Returns:**
   * A boolean value indicating whether the synchronization was successful.
   */
  synchronizeAuthenticationRequestData: SynchronizeAuthenticationRequestDataPayload;
  /**
   * Synchronizes bank account data with third-party data providers.
   *
   *
   * **Returns:**
   * A boolean value indicating whether the synchronization was successful.
   */
  synchronizeBankAccountData: SynchronizeBankAccountDataPayload;
  /**
   * Synchronizes banking institution data with third-party data providers.
   *
   *
   * **Returns:**
   * A boolean value indicating whether the synchronization was successful.
   */
  synchronizeBankingInstitutionData: SynchronizeBankingInstitutionDataPayload;
  /**
   * Synchronizes transaction data with third-party data providers.
   *
   *
   * **Returns:**
   * A boolean value indicating whether the synchronization was successful.
   */
  synchronizeTransactionData: SynchronizeTransactionDataPayload;
  /** Update the name and description of an existing banking account. */
  updateBankAccount: UpdateBankAccountPayload;
  /** Update an existing banking institution. */
  updateBankingInstitution: UpdateBankingInstitutionPayload;
  /** Update the category and notes of an existing transaction. */
  updateTransaction: UpdateTransactionPayload;
};


/** AuthenticationRequest related mutation resolvers. */
export type MutationCreateAuthenticationRequestArgs = {
  input: CreateAuthenticationRequestInput;
};


/** AuthenticationRequest related mutation resolvers. */
export type MutationCreateBankAccountArgs = {
  input: CreateBankAccountInput;
};


/** AuthenticationRequest related mutation resolvers. */
export type MutationCreateBankingInstitutionArgs = {
  input: CreateBankingInstitutionInput;
};


/** AuthenticationRequest related mutation resolvers. */
export type MutationCreateTransactionArgs = {
  input: CreateTransactionInput;
};


/** AuthenticationRequest related mutation resolvers. */
export type MutationDeleteAuthenticationRequestArgs = {
  input: DeleteAuthenticationRequestInput;
};


/** AuthenticationRequest related mutation resolvers. */
export type MutationDeleteBankAccountArgs = {
  input: DeleteBankAccountInput;
};


/** AuthenticationRequest related mutation resolvers. */
export type MutationDeleteBankingInstitutionArgs = {
  input: DeleteBankingInstitutionInput;
};


/** AuthenticationRequest related mutation resolvers. */
export type MutationDeleteTransactionArgs = {
  input: DeleteTransactionInput;
};


/** AuthenticationRequest related mutation resolvers. */
export type MutationSetBankAccountIncludeInAnalyticsArgs = {
  input: SetBankAccountIncludeInAnalyticsInput;
};


/** AuthenticationRequest related mutation resolvers. */
export type MutationUpdateBankAccountArgs = {
  input: UpdateBankAccountInput;
};


/** AuthenticationRequest related mutation resolvers. */
export type MutationUpdateBankingInstitutionArgs = {
  input: UpdateBankingInstitutionInput;
};


/** AuthenticationRequest related mutation resolvers. */
export type MutationUpdateTransactionArgs = {
  input: UpdateTransactionInput;
};

export type NetWorthPoint = {
  __typename: 'NetWorthPoint';
  date: Scalars['Date']['output'];
  value: Scalars['Decimal']['output'];
};

export type NetWorthSeries = {
  __typename: 'NetWorthSeries';
  currency: Maybe<Scalars['String']['output']>;
  points: Array<NetWorthPoint>;
};

/** Information about pagination in a connection. */
export type PageInfo = {
  __typename: 'PageInfo';
  /** When paginating forwards, the cursor to continue. */
  endCursor: Maybe<Scalars['String']['output']>;
  /** Indicates whether more edges exist following the set defined by the clients arguments. */
  hasNextPage: Scalars['Boolean']['output'];
  /** Indicates whether more edges exist prior the set defined by the clients arguments. */
  hasPreviousPage: Scalars['Boolean']['output'];
  /** When paginating backwards, the cursor to continue. */
  startCursor: Maybe<Scalars['String']['output']>;
};

export type PayeeSpending = {
  __typename: 'PayeeSpending';
  amount: Scalars['Decimal']['output'];
  payee: Maybe<Scalars['String']['output']>;
  transactionCount: Scalars['Int']['output'];
};

/** A connection to a list of items. */
export type PayeeTransactionsConnection = {
  __typename: 'PayeeTransactionsConnection';
  /** A list of edges. */
  edges: Maybe<Array<PayeeTransactionsEdge>>;
  /** A flattened list of the nodes. */
  nodes: Maybe<Array<Transaction>>;
  /** Information to aid in pagination. */
  pageInfo: PageInfo;
};

/** An edge in a connection. */
export type PayeeTransactionsEdge = {
  __typename: 'PayeeTransactionsEdge';
  /** A cursor for use in pagination. */
  cursor: Scalars['String']['output'];
  /** The item at the end of the edge. */
  node: Transaction;
};

/** AuthenticationRequest related query resolvers. */
export type Query = {
  __typename: 'Query';
  /** Look up authentication requests by their id. */
  authenticationRequest: Maybe<AuthenticationRequest>;
  /** Look up authentication requests. */
  authenticationRequests: Array<AuthenticationRequest>;
  /** Look up an account by its id. */
  bankAccount: Maybe<BankAccount>;
  /** Look up accounts. */
  bankAccounts: Maybe<BankAccountsConnection>;
  /** Look up banking institutions by their id. */
  bankingInstitution: Maybe<BankingInstitution>;
  /** Look up banking institutions. */
  bankingInstitutions: Maybe<BankingInstitutionsConnection>;
  /**
   * Look up the combined balance of the accounts included in analytics at the end of each day, from the day of
   * the earliest transaction up to today (UTC) but at most 365 days. There is one series per currency, the one
   * with the most accounts first.
   */
  netWorthHistory: Array<NetWorthSeries>;
  /** Look up the transactions counted as the spending of a payee in spendingByPayee, the most recent first. */
  payeeTransactions: Maybe<PayeeTransactionsConnection>;
  /**
   * Look up the money spent per payee by the accounts included in analytics, in the booked outgoing transactions
   * between two days (UTC). There is one result per currency, the one with the most transactions first.
   */
  spendingByPayee: Array<SpendingByPayee>;
  /** Look up transactions. */
  transactions: Maybe<TransactionsConnection>;
  /** Look up transactions of an account. */
  transactionsByAccountId: Maybe<TransactionsByAccountIdConnection>;
};


/** AuthenticationRequest related query resolvers. */
export type QueryAuthenticationRequestArgs = {
  authenticationId: Scalars['UUID']['input'];
  refresh?: Scalars['Boolean']['input'];
};


/** AuthenticationRequest related query resolvers. */
export type QueryBankAccountArgs = {
  accountId: Scalars['UUID']['input'];
};


/** AuthenticationRequest related query resolvers. */
export type QueryBankAccountsArgs = {
  after?: InputMaybe<Scalars['String']['input']>;
  before?: InputMaybe<Scalars['String']['input']>;
  first?: InputMaybe<Scalars['Int']['input']>;
  last?: InputMaybe<Scalars['Int']['input']>;
  where?: InputMaybe<BankAccountFilterInput>;
};


/** AuthenticationRequest related query resolvers. */
export type QueryBankingInstitutionArgs = {
  institutionId: Scalars['UUID']['input'];
};


/** AuthenticationRequest related query resolvers. */
export type QueryBankingInstitutionsArgs = {
  after?: InputMaybe<Scalars['String']['input']>;
  before?: InputMaybe<Scalars['String']['input']>;
  countryCode?: InputMaybe<Scalars['String']['input']>;
  first?: InputMaybe<Scalars['Int']['input']>;
  last?: InputMaybe<Scalars['Int']['input']>;
};


/** AuthenticationRequest related query resolvers. */
export type QueryPayeeTransactionsArgs = {
  after?: InputMaybe<Scalars['String']['input']>;
  before?: InputMaybe<Scalars['String']['input']>;
  currency: Scalars['String']['input'];
  first?: InputMaybe<Scalars['Int']['input']>;
  from: Scalars['Date']['input'];
  last?: InputMaybe<Scalars['Int']['input']>;
  payee?: InputMaybe<Scalars['String']['input']>;
  to: Scalars['Date']['input'];
};


/** AuthenticationRequest related query resolvers. */
export type QuerySpendingByPayeeArgs = {
  from: Scalars['Date']['input'];
  to: Scalars['Date']['input'];
};


/** AuthenticationRequest related query resolvers. */
export type QueryTransactionsArgs = {
  after?: InputMaybe<Scalars['String']['input']>;
  before?: InputMaybe<Scalars['String']['input']>;
  first?: InputMaybe<Scalars['Int']['input']>;
  last?: InputMaybe<Scalars['Int']['input']>;
};


/** AuthenticationRequest related query resolvers. */
export type QueryTransactionsByAccountIdArgs = {
  accountId: Scalars['UUID']['input'];
  after?: InputMaybe<Scalars['String']['input']>;
  before?: InputMaybe<Scalars['String']['input']>;
  first?: InputMaybe<Scalars['Int']['input']>;
  last?: InputMaybe<Scalars['Int']['input']>;
};

export type SetBankAccountIncludeInAnalyticsError = BankAccountNotFoundError;

export type SetBankAccountIncludeInAnalyticsInput = {
  /** The id of the bank account to update. */
  bankAccountId: Scalars['UUID']['input'];
  /** Whether the account should be included in analytics. */
  includeInAnalytics: Scalars['Boolean']['input'];
};

export type SetBankAccountIncludeInAnalyticsPayload = {
  __typename: 'SetBankAccountIncludeInAnalyticsPayload';
  bankAccount: Maybe<BankAccount>;
  errors: Maybe<Array<SetBankAccountIncludeInAnalyticsError>>;
};

export type SpendingByPayee = {
  __typename: 'SpendingByPayee';
  currency: Scalars['String']['output'];
  payees: Array<PayeeSpending>;
  total: Scalars['Decimal']['output'];
};

export type StringOperationFilterInput = {
  and?: InputMaybe<Array<StringOperationFilterInput>>;
  contains?: InputMaybe<Scalars['String']['input']>;
  endsWith?: InputMaybe<Scalars['String']['input']>;
  eq?: InputMaybe<Scalars['String']['input']>;
  in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  ncontains?: InputMaybe<Scalars['String']['input']>;
  nendsWith?: InputMaybe<Scalars['String']['input']>;
  neq?: InputMaybe<Scalars['String']['input']>;
  nin?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  nstartsWith?: InputMaybe<Scalars['String']['input']>;
  or?: InputMaybe<Array<StringOperationFilterInput>>;
  startsWith?: InputMaybe<Scalars['String']['input']>;
};

/** Subscriptions to the synchronization of third-party data. */
export type Subscription = {
  __typename: 'Subscription';
  /**
   * Is sent whenever a synchronization retrieved data from a data provider, successfully or not, so the data and
   * its sync status can be refetched.
   */
  dataSynchronized: DataSynchronization;
};

export enum SyncState {
  NeedsReauthentication = 'NEEDS_REAUTHENTICATION',
  NotSynced = 'NOT_SYNCED',
  Retrying = 'RETRYING',
  UpToDate = 'UP_TO_DATE'
}

export type SyncStatus = {
  __typename: 'SyncStatus';
  lastError: Maybe<Scalars['String']['output']>;
  lastSuccessfulSync: Maybe<Scalars['DateTime']['output']>;
  nextRetry: Maybe<Scalars['DateTime']['output']>;
  state: SyncState;
};

export type SynchronizeAuthenticationRequestDataPayload = {
  __typename: 'SynchronizeAuthenticationRequestDataPayload';
  boolean: Maybe<Scalars['Boolean']['output']>;
};

export type SynchronizeBankAccountDataPayload = {
  __typename: 'SynchronizeBankAccountDataPayload';
  boolean: Maybe<Scalars['Boolean']['output']>;
};

export type SynchronizeBankingInstitutionDataPayload = {
  __typename: 'SynchronizeBankingInstitutionDataPayload';
  boolean: Maybe<Scalars['Boolean']['output']>;
};

export type SynchronizeTransactionDataPayload = {
  __typename: 'SynchronizeTransactionDataPayload';
  boolean: Maybe<Scalars['Boolean']['output']>;
};

export type Transaction = {
  __typename: 'Transaction';
  amount: Scalars['Decimal']['output'];
  bankAccount: Maybe<BankAccount>;
  bankTransactionId: Maybe<Scalars['String']['output']>;
  bookingDate: Maybe<Scalars['DateTime']['output']>;
  category: Maybe<Scalars['String']['output']>;
  currency: Scalars['String']['output'];
  date: Maybe<Scalars['DateTime']['output']>;
  description: Maybe<Scalars['String']['output']>;
  externalId: Maybe<Scalars['String']['output']>;
  id: Maybe<Scalars['UUID']['output']>;
  notes: Maybe<Scalars['String']['output']>;
  payee: Maybe<Scalars['String']['output']>;
  payer: Maybe<Scalars['String']['output']>;
  source: DataSource;
  status: TransactionStatus;
  valueDate: Maybe<Scalars['DateTime']['output']>;
};

export type TransactionFilterInput = {
  amount?: InputMaybe<DecimalOperationFilterInput>;
  and?: InputMaybe<Array<TransactionFilterInput>>;
  bankAccount?: InputMaybe<BankAccountFilterInput>;
  bankTransactionId?: InputMaybe<StringOperationFilterInput>;
  bookingDate?: InputMaybe<DateTimeOperationFilterInput>;
  category?: InputMaybe<StringOperationFilterInput>;
  currency?: InputMaybe<StringOperationFilterInput>;
  date?: InputMaybe<DateTimeOperationFilterInput>;
  description?: InputMaybe<StringOperationFilterInput>;
  externalId?: InputMaybe<StringOperationFilterInput>;
  id?: InputMaybe<UuidOperationFilterInput>;
  notes?: InputMaybe<StringOperationFilterInput>;
  or?: InputMaybe<Array<TransactionFilterInput>>;
  payee?: InputMaybe<StringOperationFilterInput>;
  payer?: InputMaybe<StringOperationFilterInput>;
  source?: InputMaybe<DataSourceOperationFilterInput>;
  status?: InputMaybe<TransactionStatusOperationFilterInput>;
  valueDate?: InputMaybe<DateTimeOperationFilterInput>;
};

/** The requested transaction doesn't exist. */
export type TransactionNotFoundError = Error & {
  __typename: 'TransactionNotFoundError';
  /** The id of the transaction. */
  id: Scalars['UUID']['output'];
  /** Describes the error. */
  message: Scalars['String']['output'];
};

export enum TransactionStatus {
  Booked = 'BOOKED',
  Pending = 'PENDING'
}

export type TransactionStatusOperationFilterInput = {
  eq?: InputMaybe<TransactionStatus>;
  in?: InputMaybe<Array<TransactionStatus>>;
  neq?: InputMaybe<TransactionStatus>;
  nin?: InputMaybe<Array<TransactionStatus>>;
};

/** The transaction can't be deleted while its account is synchronized, as the synchronization would recreate it. */
export type TransactionSynchronizedError = Error & {
  __typename: 'TransactionSynchronizedError';
  /** The id of the transaction. */
  id: Scalars['UUID']['output'];
  /** Describes the error. */
  message: Scalars['String']['output'];
};

/** A connection to a list of items. */
export type TransactionsByAccountIdConnection = {
  __typename: 'TransactionsByAccountIdConnection';
  /** A list of edges. */
  edges: Maybe<Array<TransactionsByAccountIdEdge>>;
  /** A flattened list of the nodes. */
  nodes: Maybe<Array<Transaction>>;
  /** Information to aid in pagination. */
  pageInfo: PageInfo;
};

/** An edge in a connection. */
export type TransactionsByAccountIdEdge = {
  __typename: 'TransactionsByAccountIdEdge';
  /** A cursor for use in pagination. */
  cursor: Scalars['String']['output'];
  /** The item at the end of the edge. */
  node: Transaction;
};

/** A connection to a list of items. */
export type TransactionsConnection = {
  __typename: 'TransactionsConnection';
  /** A list of edges. */
  edges: Maybe<Array<TransactionsEdge>>;
  /** A flattened list of the nodes. */
  nodes: Maybe<Array<Transaction>>;
  /** Information to aid in pagination. */
  pageInfo: PageInfo;
};

/** An edge in a connection. */
export type TransactionsEdge = {
  __typename: 'TransactionsEdge';
  /** A cursor for use in pagination. */
  cursor: Scalars['String']['output'];
  /** The item at the end of the edge. */
  node: Transaction;
};

export type UpdateBankAccountError = BankAccountNotFoundError;

/** Payload required to update a bank account through the API. */
export type UpdateBankAccountInput = {
  /** A description of this account. If empty, a synchronized account shows its bank's description again. */
  description?: InputMaybe<Scalars['String']['input']>;
  /** The id of the bank account to update. */
  id: Scalars['UUID']['input'];
  /** The name of the account. If empty, a synchronized account shows its bank's name again. */
  name: Scalars['String']['input'];
};

export type UpdateBankAccountPayload = {
  __typename: 'UpdateBankAccountPayload';
  bankAccount: Maybe<BankAccount>;
  errors: Maybe<Array<UpdateBankAccountError>>;
};

export type UpdateBankingInstitutionError = BankingInstitutionNotFoundError;

/** Payload required to update a banking institution through the API. */
export type UpdateBankingInstitutionInput = {
  /** The Business Identifier Code (BIC) of the institution. */
  bic: Scalars['String']['input'];
  /** The countries the institution operates in. */
  countries: Array<Scalars['String']['input']>;
  /** The id of the banking institution to update. */
  id: Scalars['UUID']['input'];
  /** A Uri for the logo of the institution. */
  logoUri: Scalars['URL']['input'];
  /** The name of the institution. */
  name: Scalars['String']['input'];
};

export type UpdateBankingInstitutionPayload = {
  __typename: 'UpdateBankingInstitutionPayload';
  bankingInstitution: Maybe<BankingInstitution>;
  errors: Maybe<Array<UpdateBankingInstitutionError>>;
};

export type UpdateTransactionError = TransactionNotFoundError;

/** Payload required to update a transaction through the API. */
export type UpdateTransactionInput = {
  /** The category this transaction belongs to, empty or omitted to remove it. */
  category?: InputMaybe<Scalars['String']['input']>;
  /** The id of the transaction to update. */
  id: Scalars['UUID']['input'];
  /** User created notes for this transaction, empty or omitted to remove them. */
  notes?: InputMaybe<Scalars['String']['input']>;
};

export type UpdateTransactionPayload = {
  __typename: 'UpdateTransactionPayload';
  errors: Maybe<Array<UpdateTransactionError>>;
  transaction: Maybe<Transaction>;
};

export type UrlOperationFilterInput = {
  eq?: InputMaybe<Scalars['URL']['input']>;
  gt?: InputMaybe<Scalars['URL']['input']>;
  gte?: InputMaybe<Scalars['URL']['input']>;
  in?: InputMaybe<Array<InputMaybe<Scalars['URL']['input']>>>;
  lt?: InputMaybe<Scalars['URL']['input']>;
  lte?: InputMaybe<Scalars['URL']['input']>;
  neq?: InputMaybe<Scalars['URL']['input']>;
  ngt?: InputMaybe<Scalars['URL']['input']>;
  ngte?: InputMaybe<Scalars['URL']['input']>;
  nin?: InputMaybe<Array<InputMaybe<Scalars['URL']['input']>>>;
  nlt?: InputMaybe<Scalars['URL']['input']>;
  nlte?: InputMaybe<Scalars['URL']['input']>;
};

export type UuidOperationFilterInput = {
  eq?: InputMaybe<Scalars['UUID']['input']>;
  gt?: InputMaybe<Scalars['UUID']['input']>;
  gte?: InputMaybe<Scalars['UUID']['input']>;
  in?: InputMaybe<Array<InputMaybe<Scalars['UUID']['input']>>>;
  lt?: InputMaybe<Scalars['UUID']['input']>;
  lte?: InputMaybe<Scalars['UUID']['input']>;
  neq?: InputMaybe<Scalars['UUID']['input']>;
  ngt?: InputMaybe<Scalars['UUID']['input']>;
  ngte?: InputMaybe<Scalars['UUID']['input']>;
  nin?: InputMaybe<Array<InputMaybe<Scalars['UUID']['input']>>>;
  nlt?: InputMaybe<Scalars['UUID']['input']>;
  nlte?: InputMaybe<Scalars['UUID']['input']>;
};

export type AuthRequestWithAccountsFragment = { __typename: 'AuthenticationRequest', id: unknown | null, externalId: string | null, status: AuthenticationStatus, authenticationLink: unknown, createdAt: Date, accessExpiresAt: Date, institution: { __typename: 'BankingInstitution', id: unknown | null, name: string, bic: string, logoUri: unknown, discontinued: boolean } | null, associatedAccounts: Array<{ __typename: 'BankAccount', id: unknown | null, externalId: string | null, iban: string | null, name: string | null, description: string | null, accountType: string | null, balance: number | null, currency: string | null, ownerName: string | null, includeInAnalytics: boolean, associatedInstitution: { __typename: 'BankingInstitution', id: unknown | null, name: string, bic: string, logoUri: unknown, discontinued: boolean } | null, syncStatus: { __typename: 'SyncStatus', state: SyncState, lastSuccessfulSync: Date | null, lastError: string | null, nextRetry: Date | null } }> };

export type BankAccountDetailsFragment = { __typename: 'BankAccount', id: unknown | null, iban: string | null, name: string | null, description: string | null, accountType: string | null, balance: number | null, currency: string | null, ownerName: string | null, includeInAnalytics: boolean, associatedInstitution: { __typename: 'BankingInstitution', name: string, bic: string, logoUri: unknown } | null };

export type BankAccountSummaryFragment = { __typename: 'BankAccount', id: unknown | null, iban: string | null, name: string | null, balance: number | null, currency: string | null, includeInAnalytics: boolean, associatedInstitution: { __typename: 'BankingInstitution', name: string, logoUri: unknown } | null, syncStatus: { __typename: 'SyncStatus', state: SyncState, lastSuccessfulSync: Date | null, lastError: string | null, nextRetry: Date | null } };

export type SyncStatusFieldsFragment = { __typename: 'SyncStatus', state: SyncState, lastSuccessfulSync: Date | null, lastError: string | null, nextRetry: Date | null };

export type TransactionFragment = { __typename: 'Transaction', id: unknown | null, date: Date | null, amount: number, payer: string | null, payee: string | null, description: string | null, currency: string, status: TransactionStatus };

export type CreateAuthenticationRequestMutationVariables = Exact<{
  institutionId: Scalars['UUID']['input'];
  redirectUri: Scalars['String']['input'];
}>;


export type CreateAuthenticationRequestMutation = { createAuthenticationRequest: { __typename: 'CreateAuthenticationRequestPayload', authenticationRequest: { __typename: 'AuthenticationRequest', id: unknown | null, externalId: string | null, status: AuthenticationStatus, authenticationLink: unknown, associatedAccounts: Array<{ __typename: 'BankAccount', id: unknown | null }> } | null, errors: Array<
      | { __typename: 'BankDataProviderError', message: string }
      | { __typename: 'BankingInstitutionNotFoundError', message: string }
      | { __typename: 'InstitutionNotConnectableError', message: string }
      | { __typename: 'InvalidRedirectUriError', message: string }
    > | null } };

export type DeleteAuthenticationRequestMutationVariables = Exact<{
  authenticationId: Scalars['UUID']['input'];
}>;


export type DeleteAuthenticationRequestMutation = { deleteAuthenticationRequest: { __typename: 'DeleteAuthenticationRequestPayload', deleteResponse: { __typename: 'DeleteResponse', deletedId: unknown } | null, errors: Array<
      | { __typename: 'AuthenticationRequestNotFoundError', message: string }
      | { __typename: 'BankDataProviderError', message: string }
    > | null } };

export type SetBankAccountIncludeInAnalyticsMutationVariables = Exact<{
  bankAccountId: Scalars['UUID']['input'];
  includeInAnalytics: Scalars['Boolean']['input'];
}>;


export type SetBankAccountIncludeInAnalyticsMutation = { setBankAccountIncludeInAnalytics: { __typename: 'SetBankAccountIncludeInAnalyticsPayload', bankAccount: { __typename: 'BankAccount', id: unknown | null, includeInAnalytics: boolean } | null, errors: Array<{ __typename: 'BankAccountNotFoundError', message: string }> | null } };

export type GetAuthRequestWithAccountsQueryVariables = Exact<{
  authenticationId: Scalars['UUID']['input'];
}>;


export type GetAuthRequestWithAccountsQuery = { authenticationRequest: { __typename: 'AuthenticationRequest', id: unknown | null, externalId: string | null, status: AuthenticationStatus, authenticationLink: unknown, createdAt: Date, accessExpiresAt: Date, institution: { __typename: 'BankingInstitution', id: unknown | null, name: string, bic: string, logoUri: unknown, discontinued: boolean } | null, associatedAccounts: Array<{ __typename: 'BankAccount', id: unknown | null, externalId: string | null, iban: string | null, name: string | null, description: string | null, accountType: string | null, balance: number | null, currency: string | null, ownerName: string | null, includeInAnalytics: boolean, associatedInstitution: { __typename: 'BankingInstitution', id: unknown | null, name: string, bic: string, logoUri: unknown, discontinued: boolean } | null, syncStatus: { __typename: 'SyncStatus', state: SyncState, lastSuccessfulSync: Date | null, lastError: string | null, nextRetry: Date | null } }> } | null };

export type GetAuthRequestsWithAccountsQueryVariables = Exact<{ [key: string]: never; }>;


export type GetAuthRequestsWithAccountsQuery = { authenticationRequests: Array<{ __typename: 'AuthenticationRequest', id: unknown | null, externalId: string | null, status: AuthenticationStatus, authenticationLink: unknown, createdAt: Date, accessExpiresAt: Date, institution: { __typename: 'BankingInstitution', id: unknown | null, name: string, bic: string, logoUri: unknown, discontinued: boolean } | null, associatedAccounts: Array<{ __typename: 'BankAccount', id: unknown | null, externalId: string | null, iban: string | null, name: string | null, description: string | null, accountType: string | null, balance: number | null, currency: string | null, ownerName: string | null, includeInAnalytics: boolean, associatedInstitution: { __typename: 'BankingInstitution', id: unknown | null, name: string, bic: string, logoUri: unknown, discontinued: boolean } | null, syncStatus: { __typename: 'SyncStatus', state: SyncState, lastSuccessfulSync: Date | null, lastError: string | null, nextRetry: Date | null } }> }> };

export type GetAuthenticationRequestQueryVariables = Exact<{
  authenticationId: Scalars['UUID']['input'];
}>;


export type GetAuthenticationRequestQuery = { authenticationRequest: { __typename: 'AuthenticationRequest', id: unknown | null, externalId: string | null, status: AuthenticationStatus, authenticationLink: unknown, associatedAccounts: Array<{ __typename: 'BankAccount', id: unknown | null }> } | null };

export type GetBankAccountQueryVariables = Exact<{
  accountId: Scalars['UUID']['input'];
}>;


export type GetBankAccountQuery = { bankAccount: { __typename: 'BankAccount', id: unknown | null, iban: string | null, name: string | null, description: string | null, accountType: string | null, balance: number | null, currency: string | null, ownerName: string | null, includeInAnalytics: boolean, associatedInstitution: { __typename: 'BankingInstitution', name: string, bic: string, logoUri: unknown } | null } | null };

export type GetBankAccountsQueryVariables = Exact<{
  first: Scalars['Int']['input'];
}>;


export type GetBankAccountsQuery = { bankAccounts: { __typename: 'BankAccountsConnection', nodes: Array<{ __typename: 'BankAccount', id: unknown | null, iban: string | null, name: string | null, balance: number | null, currency: string | null, includeInAnalytics: boolean, associatedInstitution: { __typename: 'BankingInstitution', name: string, logoUri: unknown } | null, syncStatus: { __typename: 'SyncStatus', state: SyncState, lastSuccessfulSync: Date | null, lastError: string | null, nextRetry: Date | null } }> | null, pageInfo: { __typename: 'PageInfo', hasNextPage: boolean } } | null };

export type GetBankingInstitutionsQueryVariables = Exact<{
  countryCode?: InputMaybe<Scalars['String']['input']>;
  first?: InputMaybe<Scalars['Int']['input']>;
}>;


export type GetBankingInstitutionsQuery = { bankingInstitutions: { __typename: 'BankingInstitutionsConnection', pageInfo: { __typename: 'PageInfo', hasNextPage: boolean, hasPreviousPage: boolean, startCursor: string | null, endCursor: string | null }, edges: Array<{ __typename: 'BankingInstitutionsEdge', node: { __typename: 'BankingInstitution', id: unknown | null, source: DataSource, name: string, bic: string, logoUri: unknown, countries: Array<string> } }> | null } | null };

export type GetNetWorthHistoryQueryVariables = Exact<{ [key: string]: never; }>;


export type GetNetWorthHistoryQuery = { bankAccounts: { __typename: 'BankAccountsConnection', nodes: Array<{ __typename: 'BankAccount', id: unknown | null, syncStatus: { __typename: 'SyncStatus', state: SyncState } }> | null } | null, netWorthHistory: Array<{ __typename: 'NetWorthSeries', currency: string | null, points: Array<{ __typename: 'NetWorthPoint', date: Date, value: number }> }> };

export type GetPayeeTransactionsQueryVariables = Exact<{
  from: Scalars['Date']['input'];
  to: Scalars['Date']['input'];
  currency: Scalars['String']['input'];
  payee?: InputMaybe<Scalars['String']['input']>;
  first?: InputMaybe<Scalars['Int']['input']>;
  after?: InputMaybe<Scalars['String']['input']>;
}>;


export type GetPayeeTransactionsQuery = { payeeTransactions: { __typename: 'PayeeTransactionsConnection', pageInfo: { __typename: 'PageInfo', hasNextPage: boolean, endCursor: string | null }, edges: Array<{ __typename: 'PayeeTransactionsEdge', node: { __typename: 'Transaction', id: unknown | null, date: Date | null, amount: number, currency: string, description: string | null, bankAccount: { __typename: 'BankAccount', id: unknown | null, name: string | null } | null } }> | null } | null };

export type GetSpendingByPayeeQueryVariables = Exact<{
  from: Scalars['Date']['input'];
  to: Scalars['Date']['input'];
}>;


export type GetSpendingByPayeeQuery = { spendingByPayee: Array<{ __typename: 'SpendingByPayee', currency: string, total: number, payees: Array<{ __typename: 'PayeeSpending', payee: string | null, amount: number, transactionCount: number }> }> };

export type GetTransactionsByAccountIdQueryVariables = Exact<{
  accountId: Scalars['UUID']['input'];
  first?: InputMaybe<Scalars['Int']['input']>;
  after?: InputMaybe<Scalars['String']['input']>;
  last?: InputMaybe<Scalars['Int']['input']>;
  before?: InputMaybe<Scalars['String']['input']>;
}>;


export type GetTransactionsByAccountIdQuery = { transactionsByAccountId: { __typename: 'TransactionsByAccountIdConnection', pageInfo: { __typename: 'PageInfo', hasNextPage: boolean, startCursor: string | null, endCursor: string | null }, edges: Array<{ __typename: 'TransactionsByAccountIdEdge', node: { __typename: 'Transaction', id: unknown | null, date: Date | null, amount: number, payer: string | null, payee: string | null, description: string | null, currency: string, status: TransactionStatus } }> | null } | null };

export type DataSynchronizedSubscriptionVariables = Exact<{ [key: string]: never; }>;


export type DataSynchronizedSubscription = { dataSynchronized: { __typename: 'DataSynchronization', completedAt: Date } };

export const SyncStatusFieldsFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"SyncStatusFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"SyncStatus"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"state"}},{"kind":"Field","name":{"kind":"Name","value":"lastSuccessfulSync"}},{"kind":"Field","name":{"kind":"Name","value":"lastError"}},{"kind":"Field","name":{"kind":"Name","value":"nextRetry"}}]}}]} as unknown as DocumentNode<SyncStatusFieldsFragment, unknown>;
export const AuthRequestWithAccountsFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"AuthRequestWithAccounts"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"AuthenticationRequest"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"externalId"}},{"kind":"Field","name":{"kind":"Name","value":"status"}},{"kind":"Field","name":{"kind":"Name","value":"authenticationLink"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}},{"kind":"Field","name":{"kind":"Name","value":"accessExpiresAt"}},{"kind":"Field","name":{"kind":"Name","value":"institution"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"bic"}},{"kind":"Field","name":{"kind":"Name","value":"logoUri"}},{"kind":"Field","name":{"kind":"Name","value":"discontinued"}}]}},{"kind":"Field","name":{"kind":"Name","value":"associatedAccounts"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"externalId"}},{"kind":"Field","name":{"kind":"Name","value":"iban"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"description"}},{"kind":"Field","name":{"kind":"Name","value":"accountType"}},{"kind":"Field","name":{"kind":"Name","value":"balance"}},{"kind":"Field","name":{"kind":"Name","value":"currency"}},{"kind":"Field","name":{"kind":"Name","value":"ownerName"}},{"kind":"Field","name":{"kind":"Name","value":"includeInAnalytics"}},{"kind":"Field","name":{"kind":"Name","value":"associatedInstitution"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"bic"}},{"kind":"Field","name":{"kind":"Name","value":"logoUri"}},{"kind":"Field","name":{"kind":"Name","value":"discontinued"}}]}},{"kind":"Field","name":{"kind":"Name","value":"syncStatus"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"SyncStatusFields"}}]}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"SyncStatusFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"SyncStatus"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"state"}},{"kind":"Field","name":{"kind":"Name","value":"lastSuccessfulSync"}},{"kind":"Field","name":{"kind":"Name","value":"lastError"}},{"kind":"Field","name":{"kind":"Name","value":"nextRetry"}}]}}]} as unknown as DocumentNode<AuthRequestWithAccountsFragment, unknown>;
export const BankAccountDetailsFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"BankAccountDetails"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"BankAccount"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"iban"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"description"}},{"kind":"Field","name":{"kind":"Name","value":"accountType"}},{"kind":"Field","name":{"kind":"Name","value":"balance"}},{"kind":"Field","name":{"kind":"Name","value":"currency"}},{"kind":"Field","name":{"kind":"Name","value":"ownerName"}},{"kind":"Field","name":{"kind":"Name","value":"includeInAnalytics"}},{"kind":"Field","name":{"kind":"Name","value":"associatedInstitution"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"bic"}},{"kind":"Field","name":{"kind":"Name","value":"logoUri"}}]}}]}}]} as unknown as DocumentNode<BankAccountDetailsFragment, unknown>;
export const BankAccountSummaryFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"BankAccountSummary"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"BankAccount"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"iban"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"balance"}},{"kind":"Field","name":{"kind":"Name","value":"currency"}},{"kind":"Field","name":{"kind":"Name","value":"includeInAnalytics"}},{"kind":"Field","name":{"kind":"Name","value":"associatedInstitution"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"logoUri"}}]}},{"kind":"Field","name":{"kind":"Name","value":"syncStatus"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"SyncStatusFields"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"SyncStatusFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"SyncStatus"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"state"}},{"kind":"Field","name":{"kind":"Name","value":"lastSuccessfulSync"}},{"kind":"Field","name":{"kind":"Name","value":"lastError"}},{"kind":"Field","name":{"kind":"Name","value":"nextRetry"}}]}}]} as unknown as DocumentNode<BankAccountSummaryFragment, unknown>;
export const TransactionFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"Transaction"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Transaction"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"date"}},{"kind":"Field","name":{"kind":"Name","value":"amount"}},{"kind":"Field","name":{"kind":"Name","value":"payer"}},{"kind":"Field","name":{"kind":"Name","value":"payee"}},{"kind":"Field","name":{"kind":"Name","value":"description"}},{"kind":"Field","name":{"kind":"Name","value":"currency"}},{"kind":"Field","name":{"kind":"Name","value":"status"}}]}}]} as unknown as DocumentNode<TransactionFragment, unknown>;
export const CreateAuthenticationRequestDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"CreateAuthenticationRequest"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"institutionId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"UUID"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"redirectUri"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"createAuthenticationRequest"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"institutionId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"institutionId"}}},{"kind":"ObjectField","name":{"kind":"Name","value":"redirectUri"},"value":{"kind":"Variable","name":{"kind":"Name","value":"redirectUri"}}}]}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"authenticationRequest"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"externalId"}},{"kind":"Field","name":{"kind":"Name","value":"associatedAccounts"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}},{"kind":"Field","name":{"kind":"Name","value":"status"}},{"kind":"Field","name":{"kind":"Name","value":"authenticationLink"}}]}},{"kind":"Field","name":{"kind":"Name","value":"errors"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Error"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]}}]}}]} as unknown as DocumentNode<CreateAuthenticationRequestMutation, CreateAuthenticationRequestMutationVariables>;
export const DeleteAuthenticationRequestDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"DeleteAuthenticationRequest"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"authenticationId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"UUID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"deleteAuthenticationRequest"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"authenticationId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"authenticationId"}}}]}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"deleteResponse"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"deletedId"}}]}},{"kind":"Field","name":{"kind":"Name","value":"errors"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Error"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]}}]}}]} as unknown as DocumentNode<DeleteAuthenticationRequestMutation, DeleteAuthenticationRequestMutationVariables>;
export const SetBankAccountIncludeInAnalyticsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"SetBankAccountIncludeInAnalytics"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"bankAccountId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"UUID"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"includeInAnalytics"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"setBankAccountIncludeInAnalytics"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"bankAccountId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"bankAccountId"}}},{"kind":"ObjectField","name":{"kind":"Name","value":"includeInAnalytics"},"value":{"kind":"Variable","name":{"kind":"Name","value":"includeInAnalytics"}}}]}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"bankAccount"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"includeInAnalytics"}}]}},{"kind":"Field","name":{"kind":"Name","value":"errors"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Error"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]}}]}}]} as unknown as DocumentNode<SetBankAccountIncludeInAnalyticsMutation, SetBankAccountIncludeInAnalyticsMutationVariables>;
export const GetAuthRequestWithAccountsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetAuthRequestWithAccounts"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"authenticationId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"UUID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"authenticationRequest"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"authenticationId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"authenticationId"}}},{"kind":"Argument","name":{"kind":"Name","value":"refresh"},"value":{"kind":"BooleanValue","value":true}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"AuthRequestWithAccounts"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"SyncStatusFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"SyncStatus"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"state"}},{"kind":"Field","name":{"kind":"Name","value":"lastSuccessfulSync"}},{"kind":"Field","name":{"kind":"Name","value":"lastError"}},{"kind":"Field","name":{"kind":"Name","value":"nextRetry"}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"AuthRequestWithAccounts"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"AuthenticationRequest"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"externalId"}},{"kind":"Field","name":{"kind":"Name","value":"status"}},{"kind":"Field","name":{"kind":"Name","value":"authenticationLink"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}},{"kind":"Field","name":{"kind":"Name","value":"accessExpiresAt"}},{"kind":"Field","name":{"kind":"Name","value":"institution"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"bic"}},{"kind":"Field","name":{"kind":"Name","value":"logoUri"}},{"kind":"Field","name":{"kind":"Name","value":"discontinued"}}]}},{"kind":"Field","name":{"kind":"Name","value":"associatedAccounts"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"externalId"}},{"kind":"Field","name":{"kind":"Name","value":"iban"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"description"}},{"kind":"Field","name":{"kind":"Name","value":"accountType"}},{"kind":"Field","name":{"kind":"Name","value":"balance"}},{"kind":"Field","name":{"kind":"Name","value":"currency"}},{"kind":"Field","name":{"kind":"Name","value":"ownerName"}},{"kind":"Field","name":{"kind":"Name","value":"includeInAnalytics"}},{"kind":"Field","name":{"kind":"Name","value":"associatedInstitution"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"bic"}},{"kind":"Field","name":{"kind":"Name","value":"logoUri"}},{"kind":"Field","name":{"kind":"Name","value":"discontinued"}}]}},{"kind":"Field","name":{"kind":"Name","value":"syncStatus"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"SyncStatusFields"}}]}}]}}]}}]} as unknown as DocumentNode<GetAuthRequestWithAccountsQuery, GetAuthRequestWithAccountsQueryVariables>;
export const GetAuthRequestsWithAccountsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetAuthRequestsWithAccounts"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"authenticationRequests"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"AuthRequestWithAccounts"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"SyncStatusFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"SyncStatus"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"state"}},{"kind":"Field","name":{"kind":"Name","value":"lastSuccessfulSync"}},{"kind":"Field","name":{"kind":"Name","value":"lastError"}},{"kind":"Field","name":{"kind":"Name","value":"nextRetry"}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"AuthRequestWithAccounts"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"AuthenticationRequest"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"externalId"}},{"kind":"Field","name":{"kind":"Name","value":"status"}},{"kind":"Field","name":{"kind":"Name","value":"authenticationLink"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}},{"kind":"Field","name":{"kind":"Name","value":"accessExpiresAt"}},{"kind":"Field","name":{"kind":"Name","value":"institution"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"bic"}},{"kind":"Field","name":{"kind":"Name","value":"logoUri"}},{"kind":"Field","name":{"kind":"Name","value":"discontinued"}}]}},{"kind":"Field","name":{"kind":"Name","value":"associatedAccounts"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"externalId"}},{"kind":"Field","name":{"kind":"Name","value":"iban"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"description"}},{"kind":"Field","name":{"kind":"Name","value":"accountType"}},{"kind":"Field","name":{"kind":"Name","value":"balance"}},{"kind":"Field","name":{"kind":"Name","value":"currency"}},{"kind":"Field","name":{"kind":"Name","value":"ownerName"}},{"kind":"Field","name":{"kind":"Name","value":"includeInAnalytics"}},{"kind":"Field","name":{"kind":"Name","value":"associatedInstitution"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"bic"}},{"kind":"Field","name":{"kind":"Name","value":"logoUri"}},{"kind":"Field","name":{"kind":"Name","value":"discontinued"}}]}},{"kind":"Field","name":{"kind":"Name","value":"syncStatus"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"SyncStatusFields"}}]}}]}}]}}]} as unknown as DocumentNode<GetAuthRequestsWithAccountsQuery, GetAuthRequestsWithAccountsQueryVariables>;
export const GetAuthenticationRequestDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetAuthenticationRequest"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"authenticationId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"UUID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"authenticationRequest"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"authenticationId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"authenticationId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"externalId"}},{"kind":"Field","name":{"kind":"Name","value":"status"}},{"kind":"Field","name":{"kind":"Name","value":"authenticationLink"}},{"kind":"Field","name":{"kind":"Name","value":"associatedAccounts"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]}}]} as unknown as DocumentNode<GetAuthenticationRequestQuery, GetAuthenticationRequestQueryVariables>;
export const GetBankAccountDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetBankAccount"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"accountId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"UUID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"bankAccount"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"accountId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"accountId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"BankAccountDetails"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"BankAccountDetails"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"BankAccount"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"iban"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"description"}},{"kind":"Field","name":{"kind":"Name","value":"accountType"}},{"kind":"Field","name":{"kind":"Name","value":"balance"}},{"kind":"Field","name":{"kind":"Name","value":"currency"}},{"kind":"Field","name":{"kind":"Name","value":"ownerName"}},{"kind":"Field","name":{"kind":"Name","value":"includeInAnalytics"}},{"kind":"Field","name":{"kind":"Name","value":"associatedInstitution"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"bic"}},{"kind":"Field","name":{"kind":"Name","value":"logoUri"}}]}}]}}]} as unknown as DocumentNode<GetBankAccountQuery, GetBankAccountQueryVariables>;
export const GetBankAccountsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetBankAccounts"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"first"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"bankAccounts"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"first"},"value":{"kind":"Variable","name":{"kind":"Name","value":"first"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"nodes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"BankAccountSummary"}}]}},{"kind":"Field","name":{"kind":"Name","value":"pageInfo"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"hasNextPage"}}]}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"SyncStatusFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"SyncStatus"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"state"}},{"kind":"Field","name":{"kind":"Name","value":"lastSuccessfulSync"}},{"kind":"Field","name":{"kind":"Name","value":"lastError"}},{"kind":"Field","name":{"kind":"Name","value":"nextRetry"}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"BankAccountSummary"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"BankAccount"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"iban"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"balance"}},{"kind":"Field","name":{"kind":"Name","value":"currency"}},{"kind":"Field","name":{"kind":"Name","value":"includeInAnalytics"}},{"kind":"Field","name":{"kind":"Name","value":"associatedInstitution"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"logoUri"}}]}},{"kind":"Field","name":{"kind":"Name","value":"syncStatus"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"SyncStatusFields"}}]}}]}}]} as unknown as DocumentNode<GetBankAccountsQuery, GetBankAccountsQueryVariables>;
export const GetBankingInstitutionsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetBankingInstitutions"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"countryCode"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"first"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"bankingInstitutions"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"countryCode"},"value":{"kind":"Variable","name":{"kind":"Name","value":"countryCode"}}},{"kind":"Argument","name":{"kind":"Name","value":"first"},"value":{"kind":"Variable","name":{"kind":"Name","value":"first"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"pageInfo"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"hasNextPage"}},{"kind":"Field","name":{"kind":"Name","value":"hasPreviousPage"}},{"kind":"Field","name":{"kind":"Name","value":"startCursor"}},{"kind":"Field","name":{"kind":"Name","value":"endCursor"}}]}},{"kind":"Field","name":{"kind":"Name","value":"edges"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"node"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"source"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"bic"}},{"kind":"Field","name":{"kind":"Name","value":"logoUri"}},{"kind":"Field","name":{"kind":"Name","value":"countries"}}]}}]}}]}}]}}]} as unknown as DocumentNode<GetBankingInstitutionsQuery, GetBankingInstitutionsQueryVariables>;
export const GetNetWorthHistoryDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetNetWorthHistory"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"bankAccounts"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"first"},"value":{"kind":"IntValue","value":"50"}},{"kind":"Argument","name":{"kind":"Name","value":"where"},"value":{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"includeInAnalytics"},"value":{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"eq"},"value":{"kind":"BooleanValue","value":true}}]}}]}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"nodes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"syncStatus"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"state"}}]}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"netWorthHistory"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"currency"}},{"kind":"Field","name":{"kind":"Name","value":"points"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"date"}},{"kind":"Field","name":{"kind":"Name","value":"value"}}]}}]}}]}}]} as unknown as DocumentNode<GetNetWorthHistoryQuery, GetNetWorthHistoryQueryVariables>;
export const GetPayeeTransactionsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetPayeeTransactions"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"from"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Date"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"to"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Date"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"currency"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"payee"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"first"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"after"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"payeeTransactions"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"from"},"value":{"kind":"Variable","name":{"kind":"Name","value":"from"}}},{"kind":"Argument","name":{"kind":"Name","value":"to"},"value":{"kind":"Variable","name":{"kind":"Name","value":"to"}}},{"kind":"Argument","name":{"kind":"Name","value":"currency"},"value":{"kind":"Variable","name":{"kind":"Name","value":"currency"}}},{"kind":"Argument","name":{"kind":"Name","value":"payee"},"value":{"kind":"Variable","name":{"kind":"Name","value":"payee"}}},{"kind":"Argument","name":{"kind":"Name","value":"first"},"value":{"kind":"Variable","name":{"kind":"Name","value":"first"}}},{"kind":"Argument","name":{"kind":"Name","value":"after"},"value":{"kind":"Variable","name":{"kind":"Name","value":"after"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"pageInfo"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"hasNextPage"}},{"kind":"Field","name":{"kind":"Name","value":"endCursor"}}]}},{"kind":"Field","name":{"kind":"Name","value":"edges"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"node"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"date"}},{"kind":"Field","name":{"kind":"Name","value":"amount"}},{"kind":"Field","name":{"kind":"Name","value":"currency"}},{"kind":"Field","name":{"kind":"Name","value":"description"}},{"kind":"Field","name":{"kind":"Name","value":"bankAccount"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<GetPayeeTransactionsQuery, GetPayeeTransactionsQueryVariables>;
export const GetSpendingByPayeeDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetSpendingByPayee"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"from"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Date"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"to"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Date"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"spendingByPayee"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"from"},"value":{"kind":"Variable","name":{"kind":"Name","value":"from"}}},{"kind":"Argument","name":{"kind":"Name","value":"to"},"value":{"kind":"Variable","name":{"kind":"Name","value":"to"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"currency"}},{"kind":"Field","name":{"kind":"Name","value":"total"}},{"kind":"Field","name":{"kind":"Name","value":"payees"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"payee"}},{"kind":"Field","name":{"kind":"Name","value":"amount"}},{"kind":"Field","name":{"kind":"Name","value":"transactionCount"}}]}}]}}]}}]} as unknown as DocumentNode<GetSpendingByPayeeQuery, GetSpendingByPayeeQueryVariables>;
export const GetTransactionsByAccountIdDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetTransactionsByAccountId"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"accountId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"UUID"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"first"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"after"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"last"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"before"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"transactionsByAccountId"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"accountId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"accountId"}}},{"kind":"Argument","name":{"kind":"Name","value":"first"},"value":{"kind":"Variable","name":{"kind":"Name","value":"first"}}},{"kind":"Argument","name":{"kind":"Name","value":"after"},"value":{"kind":"Variable","name":{"kind":"Name","value":"after"}}},{"kind":"Argument","name":{"kind":"Name","value":"last"},"value":{"kind":"Variable","name":{"kind":"Name","value":"last"}}},{"kind":"Argument","name":{"kind":"Name","value":"before"},"value":{"kind":"Variable","name":{"kind":"Name","value":"before"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"pageInfo"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"hasNextPage"}},{"kind":"Field","name":{"kind":"Name","value":"startCursor"}},{"kind":"Field","name":{"kind":"Name","value":"endCursor"}}]}},{"kind":"Field","name":{"kind":"Name","value":"edges"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"node"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"Transaction"}}]}}]}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"Transaction"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Transaction"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"date"}},{"kind":"Field","name":{"kind":"Name","value":"amount"}},{"kind":"Field","name":{"kind":"Name","value":"payer"}},{"kind":"Field","name":{"kind":"Name","value":"payee"}},{"kind":"Field","name":{"kind":"Name","value":"description"}},{"kind":"Field","name":{"kind":"Name","value":"currency"}},{"kind":"Field","name":{"kind":"Name","value":"status"}}]}}]} as unknown as DocumentNode<GetTransactionsByAccountIdQuery, GetTransactionsByAccountIdQueryVariables>;
export const DataSynchronizedDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"subscription","name":{"kind":"Name","value":"DataSynchronized"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"dataSynchronized"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"completedAt"}}]}}]}}]} as unknown as DocumentNode<DataSynchronizedSubscription, DataSynchronizedSubscriptionVariables>;