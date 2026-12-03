import { ApolloLink, type ErrorLike } from '@apollo/client';
import { CombinedGraphQLErrors, CombinedProtocolErrors, ServerError } from '@apollo/client/errors';
import { ErrorLink } from '@apollo/client/link/error';
import { OperationTypeNode } from 'graphql';
import { tap } from 'rxjs';
import { notifications } from '@mantine/notifications';

declare module '@apollo/client' {
  interface DefaultContext {
    /**
     * Whether a failed operation shows an error notification. Set to `false` for operations whose
     * component renders the error itself. Defaults to `true`.
     */
    notifyOnError?: boolean;
  }
}

function getErrorMessages(error: ErrorLike): string[] {
  if (CombinedGraphQLErrors.is(error) || CombinedProtocolErrors.is(error)) {
    return [...new Set(error.errors.map(({ message }) => message))];
  }
  if (ServerError.is(error)) {
    return [`The server responded with status ${error.statusCode}.`];
  }
  return ['The server could not be reached. Please check your connection and try again.'];
}

/**
 * The messages of the typed errors that mutations return in their payload, e.g.
 * `{ deleteBankAccount: { errors: [{ message }] } }`.
 */
function getPayloadErrorMessages(data: unknown): string[] {
  if (typeof data !== 'object' || data === null) {
    return [];
  }

  const messages = Object.values(data).flatMap((payload: unknown) => {
    const errors = (payload as { errors?: unknown } | null)?.errors;
    return Array.isArray(errors)
      ? errors
          .map((error: { message?: unknown }) => error.message)
          .filter((message) => typeof message === 'string')
      : [];
  });
  return [...new Set(messages)];
}

function notifyError(message: string) {
  notifications.show({
    // Identical messages (e.g. several queries failing while offline) are only shown once
    id: `graphql-error:${message}`,
    color: 'red',
    title: 'Something went wrong',
    message,
  });
}

const operationErrorLink = new ErrorLink(({ error, operation }) => {
  if (operation.getContext().notifyOnError !== false) {
    getErrorMessages(error).forEach(notifyError);
  }
});

const payloadErrorLink = new ApolloLink((operation, forward) =>
  forward(operation).pipe(
    tap((result) => {
      if (
        operation.operationType === OperationTypeNode.MUTATION &&
        operation.getContext().notifyOnError !== false
      ) {
        getPayloadErrorMessages(result.data).forEach(notifyError);
      }
    })
  )
);

/**
 * Shows a notification for every failed GraphQL operation and every error a mutation returns in its
 * payload, unless the operation opts out via the `notifyOnError` context option.
 */
export const errorLink = ApolloLink.from([operationErrorLink, payloadErrorLink]);
