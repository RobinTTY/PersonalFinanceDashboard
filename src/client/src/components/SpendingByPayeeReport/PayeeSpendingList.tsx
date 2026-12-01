import { useEffect, useRef } from 'react';
import { IconChevronDown, IconChevronRight } from '@tabler/icons-react';
import { formatMoney } from '@utility';
import { ColorSwatch, Group, Progress, Stack, Text, UnstyledButton } from '@mantine/core';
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
  /** Called with the slice of the hovered or focused row, or `null` once the pointer and focus left the list. */
  onHoverSlice?: (index: number | null) => void;
  /** Called with the row the user picked. */
  onSelectRow?: (row: PayeeRow) => void;
  /** The number of rows from the top whose height is reported to `onMeasure`. */
  measuredRows?: number;
  /** Called with the height of the measured rows whenever it may have changed. */
  onMeasure?: (height: number) => void;
}

/**
 * Lists how much was spent on each payee, with bars on a shared scale so the payees can be compared. Each row can
 * be picked, by clicking anywhere on it or through the button on its name.
 */
export function PayeeSpendingList({
  rows,
  total,
  currency,
  sliceOfRow,
  sliceColors,
  highlightedSlice,
  onHoverSlice,
  onSelectRow,
  measuredRows = 0,
  onMeasure,
}: PayeeSpendingListProps) {
  const listRef = useRef<HTMLDivElement>(null);
  const pickedFoldedRow = useRef<number | null>(null);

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

  // Picking "Other payees" may replace its row with the payees it folds, the focus then moves to the first of them
  useEffect(() => {
    const index = pickedFoldedRow.current;
    pickedFoldedRow.current = null;
    const list = listRef.current;
    if (index != null && list && !list.contains(document.activeElement)) {
      list.querySelectorAll('button')[index]?.focus();
    }
  }, [rows]);

  // The bars are relative to the largest payee, so the differences between them stay readable
  const max = Math.max(...rows.map((row) => row.amount), 0);

  return (
    <Stack
      ref={listRef}
      gap={4}
      component="ul"
      m={0}
      p={0}
      style={{ listStyle: 'none' }}
      // Only leaving the whole list ends the hover, so moving between rows of one slice, or across the gaps
      // between rows, doesn't emphasize the slice again
      onMouseLeave={() => onHoverSlice?.(null)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          onHoverSlice?.(null);
        }
      }}
    >
      {rows.map((row, index) => {
        const name = rowName(row);
        const slice = sliceOfRow[index];
        return (
          <li
            key={rowKey(row)}
            className={classes.row}
            data-highlighted={highlightedSlice != null && slice === highlightedSlice}
            onMouseEnter={() => onHoverSlice?.(slice)}
          >
            <Group className={classes.name} gap="sm" wrap="nowrap">
              <ColorSwatch color={sliceColors[slice]} size={10} withShadow={false} />
              <Stack gap={0} miw={0}>
                <UnstyledButton
                  className={classes.select}
                  onClick={() => {
                    if (row.otherPayees > 0) {
                      pickedFoldedRow.current = index;
                    }
                    onSelectRow?.(row);
                  }}
                  // Focus given back after a click, e.g. when the drawer closes, doesn't emphasize the slice
                  onFocus={(event) => {
                    if (event.currentTarget.matches(':focus-visible')) {
                      onHoverSlice?.(slice);
                    }
                  }}
                  aria-haspopup={row.otherPayees > 0 ? undefined : 'dialog'}
                >
                  <Text
                    component="span"
                    display="block"
                    size="sm"
                    fw={500}
                    truncate="end"
                    title={name}
                  >
                    {name}
                  </Text>
                </UnstyledButton>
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
            {/* Tells apart opening the payee's transactions from showing the payees "Other" folds */}
            {row.otherPayees > 0 ? (
              <IconChevronDown className={classes.chevron} size={16} aria-hidden />
            ) : (
              <IconChevronRight className={classes.chevron} size={16} aria-hidden />
            )}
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
