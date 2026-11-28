import { useEffect, useMemo, useRef, useState } from 'react';
import { useQuery } from '@apollo/client/react';
import { BANK_ACCOUNTS_LIMIT, GetBankAccounts } from '@graphql-queries/GetBankAccounts';
import { GetTransactionsByAccountId } from '@graphql-queries/GetTransactionsByAccountId';
import { TransactionStatus } from '@graphql-types/graphql';
import { IconAlertCircle } from '@tabler/icons-react';
import { useVirtualizer } from '@tanstack/react-virtual';
import { formatDate, formatMoney } from '@utility';
import { Alert, Badge, Box, Button, Group, Loader, Stack, Text } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { AccountsHeader } from '@/components/AccountsHeader/AccountsHeader';
import { AddAccountModal } from '@/components/AddAccountModal/AddAccountModal';
import {
  PendingAuthState,
  pendingAuthStorage,
} from '@/components/AddAccountModal/pendingAuthStorage';
import classes from './Accounts.page.module.css';

const PAGE_SIZE = 50;
const ROW_HEIGHT = 52;
const VIRTUAL_OVERSCAN = 8;

export function AccountsPage() {
  const [addAccountOpened, { open: openAddAccount, close: closeAddAccount }] = useDisclosure(false);
  const [pendingAuth, setPendingAuth] = useState<PendingAuthState | undefined>(undefined);

  // Continues adding the account when the user returns from authenticating at their bank
  useEffect(() => {
    const stored = pendingAuthStorage.read();
    pendingAuthStorage.clear();
    if (stored) {
      setPendingAuth(stored);
      openAddAccount();
    }
  }, [openAddAccount]);

  const handleModalClose = () => {
    setPendingAuth(undefined);
    closeAddAccount();
  };

  const { data: accountsData, loading: isFetchingAccounts } = useQuery(GetBankAccounts, {
    variables: { first: BANK_ACCOUNTS_LIMIT },
  });
  const hasMoreAccounts = accountsData?.bankAccounts?.pageInfo.hasNextPage ?? false;

  const accounts = useMemo(
    () => accountsData?.bankAccounts?.nodes?.filter((acc) => acc.id != null) ?? [],
    [accountsData]
  );

  const [accountId, setAccountId] = useState<string | null>(null);

  // Auto-select the first account once the accounts query resolves, so the page
  // shows transactions immediately instead of an empty selector. Also recovers the
  // selection if the currently selected account leaves the list (e.g. the user
  // excludes it from analytics in the connected banks settings).
  useEffect(() => {
    if (accounts.length === 0) {
      return;
    }
    const selectionExists = accountId != null && accounts.some((a) => String(a.id) === accountId);
    if (!selectionExists) {
      setAccountId(String(accounts[0].id));
    }
  }, [accounts, accountId]);

  const currentAccount = useMemo(
    () => accounts.find((a) => String(a.id) === accountId) ?? null,
    [accounts, accountId]
  );

  const {
    data,
    loading: isFetchingTransactions,
    error,
    fetchMore,
  } = useQuery(GetTransactionsByAccountId, {
    variables: { accountId: accountId ?? '', first: PAGE_SIZE },
    skip: !accountId,
    notifyOnNetworkStatusChange: true,
    context: { notifyOnError: false },
  });

  const edges = data?.transactionsByAccountId?.edges ?? [];
  const pageInfo = data?.transactionsByAccountId?.pageInfo;

  const parentRef = useRef<HTMLDivElement>(null);
  const fetchingMoreRef = useRef(false);

  const virtualizer = useVirtualizer({
    count: edges.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => ROW_HEIGHT,
    overscan: VIRTUAL_OVERSCAN,
  });

  const virtualItems = virtualizer.getVirtualItems();

  // Reset scroll to the top when switching accounts. Each accountId has its own
  // cached list (see field policy in App.tsx), so the previous scroll offset
  // would otherwise be meaningless against a different list.
  useEffect(() => {
    parentRef.current?.scrollTo({ top: 0 });
  }, [accountId]);

  // Infinite-scroll loader: when the virtualizer renders within VIRTUAL_OVERSCAN
  // rows of the end and the server reports more pages, request the next page via
  // the cursor. fetchingMoreRef guards against the effect firing repeatedly while
  // a fetch is already in flight (each scroll tick re-runs this effect).
  useEffect(() => {
    const last = virtualItems[virtualItems.length - 1];
    if (!last || !pageInfo?.hasNextPage || fetchingMoreRef.current) {
      return;
    }
    if (last.index < edges.length - VIRTUAL_OVERSCAN) {
      return;
    }

    fetchingMoreRef.current = true;
    fetchMore({
      variables: {
        accountId,
        first: PAGE_SIZE,
        after: pageInfo.endCursor,
      },
    }).finally(() => {
      fetchingMoreRef.current = false;
    });
  }, [virtualItems, edges.length, pageInfo, fetchMore, accountId]);

  // Waiting on bank accounts query; account list not yet available
  const showAccountsLoader = isFetchingAccounts;
  // Account selected, first page of transactions still loading (no rows yet)
  const showInitialLoader =
    !isFetchingAccounts && !!accountId && isFetchingTransactions && edges.length === 0;
  // Account selected, load complete, but no transactions exist
  const showEmptyState =
    !isFetchingAccounts && !!accountId && !isFetchingTransactions && edges.length === 0;
  // Query done but user has no linked accounts
  const showNoAccounts = !isFetchingAccounts && accounts.length === 0;

  return (
    <Stack className={classes.pageStack}>
      <AccountsHeader
        currentAccount={currentAccount}
        accounts={accounts}
        loadingAccounts={isFetchingAccounts}
        onAccountChange={setAccountId}
        onAddAccount={openAddAccount}
      />

      <AddAccountModal
        opened={addAccountOpened}
        onClose={handleModalClose}
        pendingAuth={pendingAuth}
      />

      {hasMoreAccounts && (
        <Alert color="yellow" icon={<IconAlertCircle size={16} />}>
          Only the first {BANK_ACCOUNTS_LIMIT} accounts can be selected.
        </Alert>
      )}

      {error ? (
        <Alert color="red" icon={<IconAlertCircle size={16} />} title="Failed to load transactions">
          {error.message}
        </Alert>
      ) : null}

      {!showNoAccounts && !showAccountsLoader && (
        <Box className={classes.columnHeader}>
          <Text size="xs" fw={600} c="dimmed" tt="uppercase">
            Date
          </Text>
          <Text size="xs" fw={600} c="dimmed" tt="uppercase">
            Description
          </Text>
          <Text size="xs" fw={600} c="dimmed" tt="uppercase" ta="right">
            Amount
          </Text>
        </Box>
      )}

      {showAccountsLoader ? (
        <Stack align="center" justify="center" className={classes.centeredFlex}>
          <Loader size="sm" />
          <Text size="sm" c="dimmed">
            Loading accounts…
          </Text>
        </Stack>
      ) : showNoAccounts ? (
        <Stack align="center" justify="center" className={classes.centeredFlex}>
          <Text size="sm" c="dimmed">
            Connect a bank account to view transactions.
          </Text>
          <Button onClick={openAddAccount}>Add account</Button>
        </Stack>
      ) : showInitialLoader ? (
        <Stack align="center" justify="center" className={classes.centeredFlex}>
          <Loader size="sm" />
        </Stack>
      ) : showEmptyState ? (
        <Stack align="center" justify="center" className={classes.centeredFlex}>
          <Text size="sm" c="dimmed">
            No transactions for this account.
          </Text>
        </Stack>
      ) : (
        <Box ref={parentRef} className={classes.scrollContainer}>
          <div className={classes.virtualList} style={{ height: virtualizer.getTotalSize() }}>
            {virtualItems.map((virtualRow) => {
              const transaction = edges[virtualRow.index].node;
              return (
                <div
                  key={virtualRow.key}
                  className={classes.virtualRow}
                  style={{ transform: `translateY(${virtualRow.start}px)` }}
                >
                  <Text size="sm">{formatDate(transaction.valueDate)}</Text>
                  <Group gap="xs" wrap="nowrap" miw={0}>
                    <Text size="sm" truncate>
                      {/* Show the counterparty: who was paid for outgoing, who paid for incoming. Card
                          payments often only name the merchant in the description. */}
                      {(transaction.amount < 0 ? transaction.payee : transaction.payer) ??
                        transaction.description ??
                        '—'}
                    </Text>
                    {transaction.status === TransactionStatus.Pending && (
                      <Badge size="xs" variant="light" color="gray" style={{ flexShrink: 0 }}>
                        Pending
                      </Badge>
                    )}
                  </Group>
                  <Text size="sm" fw={600} ta="right" c={transaction.amount >= 0 ? 'green' : 'red'}>
                    {formatMoney(transaction.amount, transaction.currency, {
                      signDisplay: 'exceptZero',
                    })}
                  </Text>
                </div>
              );
            })}
          </div>
        </Box>
      )}
    </Stack>
  );
}
