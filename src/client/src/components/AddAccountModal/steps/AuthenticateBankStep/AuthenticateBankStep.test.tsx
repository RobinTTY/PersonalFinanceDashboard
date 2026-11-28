import { MockLink } from '@apollo/client/testing';
import { MockedProvider } from '@apollo/client/testing/react';
import type { AuthenticationStatus, GetAuthRequestWithAccountsQuery } from '@graphql-types/graphql';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { MantineProvider } from '@mantine/core';
import { createCache } from '@/graphql/cache';
import { GetAuthRequestWithAccounts } from '@/graphql/queries/GetAuthRequestWithAccounts';
import type { Wire } from '@/mocks/wire';
import { AuthenticateBankStep } from './AuthenticateBankStep';

const AUTHENTICATION_ID = 'e1000000-0000-0000-0000-000000000001';
const SUCCESS = 'Authentication Successful';

function statusResponse(status: `${AuthenticationStatus}`): MockLink.MockedResponse {
  const data: Wire<GetAuthRequestWithAccountsQuery> = {
    authenticationRequest: {
      __typename: 'AuthenticationRequest',
      id: AUTHENTICATION_ID,
      externalId: 'f1000000-0000-0000-0000-000000000001',
      status,
      authenticationLink: 'https://localhost/link',
      createdAt: '2026-11-01T00:00:00.000Z',
      accessExpiresAt: '2027-01-30T00:00:00.000Z',
      institution: null,
      associatedAccounts: [],
    },
  };
  return {
    request: {
      query: GetAuthRequestWithAccounts,
      variables: { authenticationId: AUTHENTICATION_ID },
    },
    result: { data },
  };
}

function renderStep(
  mocks: MockLink.MockedResponse[],
  props: { autoCheck?: boolean; onAuthenticated?: () => void } = {}
) {
  return render(
    <MockedProvider mocks={mocks} cache={createCache()}>
      <MantineProvider env="test">
        <AuthenticateBankStep authenticationId={AUTHENTICATION_ID} {...props} />
      </MantineProvider>
    </MockedProvider>
  );
}

/** Lets the given time pass, with React processing the updates of the checks made meanwhile. */
const advance = (milliseconds: number) => act(() => vi.advanceTimersByTimeAsync(milliseconds));

describe('AuthenticateBankStep', () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('checks the status after the first delay and reports the granted access', async () => {
    const onAuthenticated = vi.fn();
    renderStep([statusResponse('ACTIVE')], { onAuthenticated });

    await advance(29_000);
    expect(screen.queryByText(SUCCESS)).not.toBeInTheDocument();

    await advance(1_000);
    expect(await screen.findByText(SUCCESS)).toBeInTheDocument();
    expect(onAuthenticated).toHaveBeenCalledTimes(1);
  });

  it('checks again after a longer delay while the access is pending', async () => {
    renderStep([statusResponse('PENDING'), statusResponse('ACTIVE')]);

    await advance(30_000);
    await advance(59_000);
    expect(screen.queryByText(SUCCESS)).not.toBeInTheDocument();

    await advance(1_000);
    expect(await screen.findByText(SUCCESS)).toBeInTheDocument();
  });

  it('keeps checking while the status stays the same', async () => {
    renderStep([statusResponse('PENDING'), statusResponse('PENDING'), statusResponse('ACTIVE')]);

    await advance(30_000 + 60_000 + 120_000);

    expect(await screen.findByText(SUCCESS)).toBeInTheDocument();
  });

  it('keeps checking after a check failed', async () => {
    renderStep([
      {
        request: {
          query: GetAuthRequestWithAccounts,
          variables: { authenticationId: AUTHENTICATION_ID },
        },
        error: new Error('Network error'),
      },
      statusResponse('ACTIVE'),
    ]);

    await advance(30_000 + 60_000);

    expect(await screen.findByText(SUCCESS)).toBeInTheDocument();
  });

  it('checks immediately when returning from the bank', async () => {
    renderStep([statusResponse('ACTIVE')], { autoCheck: true });

    expect(await screen.findByText(SUCCESS)).toBeInTheDocument();
  });

  it('reports an incomplete authentication when the user confirms too early', async () => {
    renderStep([statusResponse('PENDING')]);

    await act(async () =>
      fireEvent.click(screen.getByRole('button', { name: /completed the authentication/ }))
    );

    expect(await screen.findByText('Authentication Not Completed')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Open GoCardless authentication' })).toHaveAttribute(
      'href',
      'https://localhost/link'
    );
  });
});
