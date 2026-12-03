import { MockLink } from '@apollo/client/testing';
import { MockedProvider } from '@apollo/client/testing/react';
import type {
  DeleteAuthenticationRequestMutation,
  GetAuthRequestsWithAccountsQuery,
} from '@graphql-types/graphql';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MantineProvider } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { createCache } from '@/graphql/cache';
import { errorLink } from '@/graphql/errorLink';
import { DeleteAuthenticationRequest } from '@/graphql/mutations/DeleteAuthenticationRequest';
import { GetAuthRequestsWithAccounts } from '@/graphql/queries/GetAuthRequestsWithAccounts';
import type { Wire } from '@/mocks/wire';
import { ConnectedBanksSection } from './ConnectedBanksSection';

const AUTHENTICATION_ID = 'e1000000-0000-0000-0000-000000000001';

const connections: MockLink.MockedResponse = {
  request: { query: GetAuthRequestsWithAccounts },
  result: {
    data: {
      authenticationRequests: [
        {
          __typename: 'AuthenticationRequest',
          id: AUTHENTICATION_ID,
          externalId: 'f1000000-0000-0000-0000-000000000001',
          status: 'ACTIVE',
          authenticationLink: 'https://localhost/link',
          createdAt: '2026-11-01T00:00:00.000Z',
          accessExpiresAt: '2027-01-30T00:00:00.000Z',
          institution: {
            __typename: 'BankingInstitution',
            id: 'institution-1',
            name: 'Test Bank',
            bic: 'TESTDEFFXXX',
            logoUri: 'https://logos.example/test-bank.png',
            discontinued: false,
          },
          associatedAccounts: [],
        },
      ],
    } satisfies Wire<GetAuthRequestsWithAccountsQuery>,
  },
  maxUsageCount: Number.POSITIVE_INFINITY,
};

function deleteResponse(
  error: Wire<DeleteAuthenticationRequestMutation>['deleteAuthenticationRequest']['errors']
): MockLink.MockedResponse {
  const data: Wire<DeleteAuthenticationRequestMutation> = {
    deleteAuthenticationRequest: {
      __typename: 'DeleteAuthenticationRequestPayload',
      deleteResponse: null,
      errors: error,
    },
  };
  return {
    request: {
      query: DeleteAuthenticationRequest,
      variables: { authenticationId: AUTHENTICATION_ID },
    },
    result: { data },
  };
}

async function removeConnection(deleteMock: MockLink.MockedResponse) {
  render(
    <MockedProvider
      cache={createCache()}
      link={errorLink.concat(new MockLink([connections, deleteMock]))}
    >
      <MantineProvider env="test">
        <ConnectedBanksSection />
      </MantineProvider>
    </MockedProvider>
  );

  await userEvent.click(
    await screen.findByRole('button', { name: 'Delete connection to Test Bank' })
  );
  await userEvent.click(screen.getByRole('button', { name: 'Remove' }));
}

describe('ConnectedBanksSection', () => {
  beforeEach(() => {
    vi.spyOn(notifications, 'show').mockReturnValue('');
  });

  afterEach(() => vi.restoreAllMocks());

  it('keeps the confirmation open to retry when GoCardless fails', async () => {
    await removeConnection(
      deleteResponse([{ __typename: 'BankDataProviderError', message: 'Rate limit exceeded' }])
    );

    await waitFor(() =>
      expect(notifications.show).toHaveBeenCalledWith(
        expect.objectContaining({ message: 'Rate limit exceeded' })
      )
    );
    expect(screen.getByRole('button', { name: 'Remove' })).toBeInTheDocument();
  });

  it('closes the confirmation when the connection no longer exists', async () => {
    await removeConnection(
      deleteResponse([
        {
          __typename: 'AuthenticationRequestNotFoundError',
          message: `Authentication request with id ${AUTHENTICATION_ID} does not exist.`,
        },
      ])
    );

    await waitFor(() =>
      expect(screen.queryByRole('button', { name: 'Remove' })).not.toBeInTheDocument()
    );
  });
});
