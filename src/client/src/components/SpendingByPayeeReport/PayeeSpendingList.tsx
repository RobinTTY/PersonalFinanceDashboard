import { useEffect, useRef } from 'react';
import { formatMoney } from '@utility';
import { ColorSwatch, Group, Progress, Stack, Text } from '@mantine/core';
import { formatShare, PayeeRow, pluralize, rowKey, rowName } from './utility/spendingByPayee';
import classes from './PayeeSpendingList.module.css';

interface PayeeSpendingListProps {
  /** The rows to show, the largest amount first and "Other" last. */
  rows: PayeeRow[];
  /** The money spent across all payees, which the shares are relative to. */
  total: number;
  /** ISO currency code of the amounts. */
  currency: string | null;
  /** The index of the chart slice each row is part of. */
  sliceOfRow: number[];
  /** The color of each chart slice. */
  sliceColors: string[];
  /** The index of the slice whose rows are emphasized, e.g. while it is hovered in the chart. */
  highlightedSlice?: number | null;
  /** Called with the slice of the hovered row, or `null` once no row is hovered. */
  onHoverSlice?: (index: number | null) => void;
  /** The number of rows from the top whose height is reported to `onMeasure`. */
  measuredRows?: number;
  /** Called with the height of the measured rows whenever it may have changed. */
  onMeasure?: (height: number) => void;
}

/**
 * Lists how much was spent on each payee, with bars on a shared scale so the payees can be compared.
 */
export function PayeeSpendingList({
  rows,
  total,
  currency,
  sliceOfRow,
  sliceColors,
  highlightedSlice,
  onHoverSlice,
  measuredRows = 0,
  onMeasure,
}: PayeeSpendingListProps) {
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const list = listRef.current;
    if (!list || !onMeasure) {
      return;
    }
    const measure = () => {
      const last = list.children[measuredRows - 1];
      onMeasure(last ? last.getBoundingClientRect().bottom - list.getBoundingClientRect().top : 0);
    };
    // Any change to the height of the rows changes the height of the list
    const observer = new ResizeObserver(measure);
    observer.observe(list);
    return () => observer.disconnect();
  }, [measuredRows, onMeasure]);

  // The bars are relative to the largest payee, so the differences between them stay readable
  const max = Math.max(...rows.map((row) => row.amount), 0);

  return (
    <Stack ref={listRef} gap={4} component="ul" m={0} p={0} style={{ listStyle: 'none' }}>
      {rows.map((row, index) => {
        const name = rowName(row);
        const slice = sliceOfRow[index];
        return (
          <li
            key={rowKey(row)}
            className={classes.row}
            data-highlighted={highlightedSlice != null && slice === highlightedSlice}
            onMouseEnter={() => onHoverSlice?.(slice)}
            onMouseLeave={() => onHoverSlice?.(null)}
          >
            <Group className={classes.name} gap="sm" wrap="nowrap">
              <ColorSwatch color={sliceColors[slice]} size={10} withShadow={false} />
              <Stack gap={0} miw={0}>
                <Text size="sm" fw={500} truncate="end" title={name}>
                  {name}
                </Text>
                <Text size="xs" c="dimmed">
                  {rowDetails(row)}
                </Text>
              </Stack>
            </Group>
            <Progress
              className={classes.bar}
              value={max === 0 ? 0 : (row.amount / max) * 100}
              color={row.otherPayees > 0 ? 'gray.6' : 'blue'}
              size="md"
              radius="sm"
              aria-hidden
              transitionDuration={300}
            />
            <div className={classes.figures}>
              <Text size="sm" fw={600}>
                {formatMoney(row.amount, currency)}
              </Text>
              <Text size="xs" c="dimmed">
                {formatShare(row.amount, total)}
              </Text>
            </div>
          </li>
        );
      })}
    </Stack>
  );
}

function rowDetails(row: PayeeRow): string {
  const transactions = pluralize(row.transactionCount, 'transaction');
  return row.otherPayees > 0
    ? `${pluralize(row.otherPayees, 'payee')} · ${transactions}`
    : transactions;
}
