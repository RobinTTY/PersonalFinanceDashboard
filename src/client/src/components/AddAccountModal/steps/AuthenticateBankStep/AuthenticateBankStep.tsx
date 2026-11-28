import { useCallback, useEffect, useRef, useState } from 'react';
import { useLazyQuery } from '@apollo/client/react';
import { Stack } from '@mantine/core';
import { GetAuthRequestWithAccounts } from '@/graphql/queries/GetAuthRequestWithAccounts';
import { AuthenticationStatus, GetAuthRequestWithAccountsQuery } from '@/graphql/types/graphql';
import { BankAuthenticationFailed } from './sub-components/BankAuthenticationFailed/BankAuthenticationFailed';
import { BankAuthenticationPending } from './sub-components/BankAuthenticationPending/BankAuthenticationPending';
import { BankAuthenticationSuccess } from './sub-components/BankAuthenticationSuccess/BankAuthenticationSuccess';
import classes from './AuthenticateBankStep.module.css';

const POLL_DELAYS = [30_000, 60_000, 120_000, 180_000, 240_000, 300_000];
const STATUS_QUERY_CONTEXT = { notifyOnError: false, refetchOnDataSynchronized: false };

enum AuthenticationState {
  Waiting,
  Confirming,
  Success,
  Failed,
}

type AuthenticationRequest = NonNullable<GetAuthRequestWithAccountsQuery['authenticationRequest']>;

interface AuthenticateBankStepProps {
  authenticationId: string | undefined;
  authenticationLink?: string;
  autoCheck?: boolean;
  onAuthenticated?: () => void;
}

/**
 * Step that guides the user through external bank authentication via GoCardless.
 *
 * Polls the authentication request at increasing intervals to detect completion.
 * Renders one of three states: waiting, success, or failed.
 *
 * @param authenticationId - ID of the authentication request to poll.
 * @param authenticationLink - Initial GoCardless authentication URL shown to the user.
 * @param autoCheck - When true, performs an immediate check instead of waiting for the first poll interval.
 * @param onAuthenticated - Called when the authentication request transitions to Active.
 */
export function AuthenticateBankStep({
  authenticationId,
  authenticationLink,
  autoCheck = false,
  onAuthenticated,
}: AuthenticateBankStepProps) {
  const [authState, setAuthState] = useState(AuthenticationState.Waiting);
  const [checkImmediately, setCheckImmediately] = useState(autoCheck);
  const [currentAuthLink, setCurrentAuthLink] = useState(authenticationLink);
  const [accountIds, setAccountIds] = useState<string[]>([]);

  const [fetchAuthenticationRequest, { loading, error }] = useLazyQuery(
    GetAuthRequestWithAccounts,
    { fetchPolicy: 'network-only' }
  );

  // The polling calls the latest callback without restarting when it changes
  const onAuthenticatedRef = useRef(onAuthenticated);
  useEffect(() => {
    onAuthenticatedRef.current = onAuthenticated;
  }, [onAuthenticated]);

  /** Queries the authentication request. A failed query is shown by the pending view and retried by the polling. */
  const fetchStatus = useCallback(async (): Promise<AuthenticationRequest | undefined> => {
    if (!authenticationId) {
      return undefined;
    }
    try {
      const { data } = await fetchAuthenticationRequest({
        variables: { authenticationId },
        context: STATUS_QUERY_CONTEXT,
      });
      return data?.authenticationRequest ?? undefined;
    } catch {
      return undefined;
    }
  }, [authenticationId, fetchAuthenticationRequest]);

  /** Shows the result of a status check and returns whether the bank granted access. */
  const applyStatus = useCallback((request: AuthenticationRequest | undefined) => {
    if (request?.authenticationLink) {
      setCurrentAuthLink(String(request.authenticationLink));
    }
    if (request?.status !== AuthenticationStatus.Active) {
      return false;
    }

    setAccountIds(
      request.associatedAccounts
        .map((account) => account.id)
        .filter((id): id is NonNullable<typeof id> => id != null)
        .map(String)
    );
    setAuthState(AuthenticationState.Success);
    onAuthenticatedRef.current?.();
    return true;
  }, []);

  // Polls at increasing intervals while waiting, until the bank granted access or the delays run out
  useEffect(() => {
    if (!authenticationId || authState !== AuthenticationState.Waiting) {
      return;
    }

    let cancelled = false;
    let timeout: ReturnType<typeof setTimeout> | undefined;
    const check = async (nextDelayIndex: number) => {
      const request = await fetchStatus();
      if (cancelled || applyStatus(request) || nextDelayIndex >= POLL_DELAYS.length) {
        return;
      }
      timeout = setTimeout(() => void check(nextDelayIndex + 1), POLL_DELAYS[nextDelayIndex]);
    };

    if (checkImmediately) {
      void check(0);
    } else {
      timeout = setTimeout(() => void check(1), POLL_DELAYS[0]);
    }

    return () => {
      cancelled = true;
      clearTimeout(timeout);
    };
  }, [authenticationId, authState, checkImmediately, fetchStatus, applyStatus]);

  /** Stops the polling and checks the status right away, once the user says they're done. */
  const handleAuthCompletedButtonPress = async () => {
    setAuthState(AuthenticationState.Confirming);
    if (!applyStatus(await fetchStatus())) {
      setAuthState(AuthenticationState.Failed);
    }
  };

  /** Returns to the waiting view and polls from the beginning again. */
  const handleRetry = () => {
    setCheckImmediately(false);
    setAuthState(AuthenticationState.Waiting);
  };

  if (authState === AuthenticationState.Success) {
    return <BankAuthenticationSuccess accountIds={accountIds} />;
  }

  if (authState === AuthenticationState.Failed) {
    return (
      <BankAuthenticationFailed
        loading={loading}
        authLink={currentAuthLink}
        onRetry={handleRetry}
      />
    );
  }

  return (
    <Stack className={classes.container} align="center" gap="xl">
      <BankAuthenticationPending
        loading={loading}
        disabled={!authenticationId}
        error={error?.message}
        onConfirm={() => void handleAuthCompletedButtonPress()}
      />
    </Stack>
  );
}
