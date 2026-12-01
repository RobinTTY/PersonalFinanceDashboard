import { useEffect, useState } from 'react';
import { useQuery } from '@apollo/client/react';
import { GetPayeeTransactions } from '@graphql-queries/GetPayeeTransactions';
import { IconAlertCircle, IconReceiptOff } from '@tabler/icons-react';
import { formatDate, formatMoney } from '@utility';
import {
  Alert,
  Anchor,
  Center,
  Drawer,
  Loader,
  Stack,
  Table,
  Text,
  ThemeIcon,
  useMantineTheme,
} from '@mantine/core';
import { useIntersection, useMediaQuery } from '@mantine/hooks';
import { formatPeriod, PayeeSpending, Period, pluralize } from './utility/spendingByPayee';

const PAGE_SIZE = 50;

interface PayeeTransactionsDrawerProps {
  /** The payee whose transactions are shown, or `null` to close the drawer. */
  payee: PayeeSpending | null;
  /** ISO currency code of the transactions. */
  currency: string;
  period: Period;
  onClose: () => void;
}

/**
 * Lists the transactions counted as the spending of a payee in a period.
 */
export function PayeeTransactionsDrawer({
  payee,
  currency,
  period,
  onClose,
}: PayeeTransactionsDrawerProps) {
  // Keeps showing the payee while the drawer closes
  const [shown, setShown] = useState(payee);
  const [loadMoreFailed, setLoadMoreFailed] = useState(false);
  if (payee && payee !== shown) {
    setShown(payee);
    setLoadMoreFailed(false);
  }

  const { data, loading, error, fetchMore } = useQuery(GetPayeeTransactions, {
    variables: { ...period, currency, payee: shown?.payee ?? null, first: PAGE_SIZE },
    skip: !shown,
    notifyOnNetworkStatusChange: true,
    context: { notifyOnError: false },
  });
  const transactions = data?.payeeTransactions?.edges?.map((edge) => edge.node) ?? [];
  const pageInfo = data?.payeeTransactions?.pageInfo;
  // Once all are loaded, the listed transactions are counted and summed, so the figures match the rows
  const allLoaded = data != null && !pageInfo?.hasNextPage;
  const count = allLoaded ? transactions.length : (shown?.transactionCount ?? 0);
  const total = transactions.reduce((sum, transaction) => sum - transaction.amount, 0);
  const theme = useMantineTheme();
  const largeScreen = useMediaQuery(`(min-width: ${theme.breakpoints.xl})`);

  // The next page loads once the end of the list scrolls into view, until loading one fails
  const { ref: endRef, entry: end } = useIntersection();
  const atEnd = end?.isIntersecting ?? false;
  useEffect(() => {
    if (!atEnd || loading || loadMoreFailed || !pageInfo?.hasNextPage) {
      return;
    }
    fetchMore({ variables: { after: pageInfo.endCursor } }).catch(() => setLoadMoreFailed(true));
  }, [atEnd, loading, loadMoreFailed, pageInfo, fetchMore]);

  return (
    <Drawer.Root
      opened={payee != null}
      onClose={onClose}
      position="right"
      size={largeScreen ? 'lg' : 'md'}
    >
      <Drawer.Overlay />
      <Drawer.Content>
        <Drawer.Header style={{ alignItems: 'flex-start' }}>
          <Stack gap={4} miw={0}>
            <Text size="xs" fw={600} c="dimmed" tt="uppercase" style={{ letterSpacing: '0.05em' }}>
              Payee
            </Text>
            <Drawer.Title fw={600} fz="lg" lh={1.3}>
              <Text component="span" inherit lineClamp={2}>
                {shown?.payee ?? 'No payee'}
              </Text>
            </Drawer.Title>
            {shown && (
              <Text size="sm" c="dimmed">
                {count > 0 && `${pluralize(count, 'transaction')} · `}
                {formatPeriod(period)}
              </Text>
            )}
          </Stack>
          <Drawer.CloseButton />
        </Drawer.Header>
        <Drawer.Body>
          {shown && (
            <Stack gap="lg">
              {error ? (
                <Alert
                  color="red"
                  icon={<IconAlertCircle size={16} />}
                  title="Failed to load transactions"
                >
                  {error.message}
                </Alert>
              ) : transactions.length === 0 ? (
                loading ? (
                  <Center py="xl">
                    <Loader size="sm" />
                  </Center>
                ) : (
                  <Stack align="center" gap="xs" py="xl" ta="center">
                    <ThemeIcon variant="light" color="gray" size="xl" radius="xl">
                      <IconReceiptOff size={22} />
                    </ThemeIcon>
                    <Text fw={500}>No transactions</Text>
                    <Text size="sm" c="dimmed" maw="20rem">
                      This payee has no transactions in this period anymore. They may have changed
                      since the report was loaded.
                    </Text>
                  </Stack>
                )
              ) : (
                <Table
                  verticalSpacing="sm"
                  styles={{
                    table: { fontVariantNumeric: 'tabular-nums' },
                    th: { color: 'var(--mantine-color-dimmed)', fontWeight: 500 },
                  }}
                >
                  <Table.Thead>
                    <Table.Tr>
                      <Table.Th>Date</Table.Th>
                      <Table.Th>Description</Table.Th>
                      <Table.Th ta="right">Amount</Table.Th>
                    </Table.Tr>
                  </Table.Thead>
                  <Table.Tbody>
                    {transactions.map((transaction) => (
                      <Table.Tr key={String(transaction.id)}>
                        <Table.Td style={{ whiteSpace: 'nowrap', verticalAlign: 'top' }}>
                          {formatDate(transaction.valueDate ?? transaction.bookingDate)}
                        </Table.Td>
                        <Table.Td style={{ verticalAlign: 'top' }}>
                          <Text size="sm" lineClamp={2} style={{ wordBreak: 'break-word' }}>
                            {transaction.description ?? '—'}
                          </Text>
                          {transaction.bankAccount?.name && (
                            <Text size="xs" c="dimmed">
                              {transaction.bankAccount.name}
                            </Text>
                          )}
                        </Table.Td>
                        <Table.Td
                          ta="right"
                          fw={600}
                          style={{ whiteSpace: 'nowrap', verticalAlign: 'top' }}
                        >
                          {/* Spending is shown as a positive amount, like in the report */}
                          {formatMoney(-transaction.amount, transaction.currency)}
                        </Table.Td>
                      </Table.Tr>
                    ))}
                  </Table.Tbody>
                  {/* Until all pages are loaded, the end of the list isn't the end of the transactions */}
                  {allLoaded && (
                    <Table.Tfoot>
                      <Table.Tr>
                        <Table.Td colSpan={2} fw={600}>
                          Total
                        </Table.Td>
                        <Table.Td ta="right" fw={700} style={{ whiteSpace: 'nowrap' }}>
                          {formatMoney(total, currency)}
                        </Table.Td>
                      </Table.Tr>
                    </Table.Tfoot>
                  )}
                </Table>
              )}

              <div ref={endRef}>
                {loadMoreFailed ? (
                  <Text size="sm" c="dimmed" ta="center">
                    Failed to load more transactions.{' '}
                    <Anchor component="button" size="sm" onClick={() => setLoadMoreFailed(false)}>
                      Try again
                    </Anchor>
                  </Text>
                ) : (
                  loading &&
                  transactions.length > 0 && (
                    <Center>
                      <Loader size="sm" />
                    </Center>
                  )
                )}
              </div>
            </Stack>
          )}
        </Drawer.Body>
      </Drawer.Content>
    </Drawer.Root>
  );
}
