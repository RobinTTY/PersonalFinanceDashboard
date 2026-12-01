import { useMemo, useState } from 'react';
import { useQuery } from '@apollo/client/react';
import { GetSpendingByPayee } from '@graphql-queries/GetSpendingByPayee';
import { IconAlertCircle } from '@tabler/icons-react';
import { formatMoney } from '@utility';
import {
  Alert,
  Anchor,
  Center,
  Group,
  Loader,
  SegmentedControl,
  Stack,
  Text,
  useComputedColorScheme,
  useMantineTheme,
} from '@mantine/core';
import { useElementSize, useMediaQuery } from '@mantine/hooks';
import { useNow } from '@/hooks/useNow';
import { PayeeSpendingDonut } from './PayeeSpendingDonut';
import { PayeeSpendingList } from './PayeeSpendingList';
import { PayeeTransactionsDrawer } from './PayeeTransactionsDrawer';
import { SLICE_PALETTES, SLICE_PAYEES, sliceColors } from './utility/sliceColors';
import {
  foldPayees,
  formatPeriod,
  PayeeRow,
  PERIOD_OPTIONS,
  periodDays,
  PeriodKey,
  pluralize,
  rowKey,
} from './utility/spendingByPayee';
import classes from './SpendingByPayeeReport.module.css';

const CHART_HEIGHT = 240;
const CHART_MIN_SIZE = 200;
/** The largest share of the report's width the chart takes beside the list. */
const CHART_MAX_WIDTH = 0.4;

interface SpendingByPayeeReportProps {
  defaultPeriod?: PeriodKey;
}

/**
 * Shows how much was spent on each payee in a period, from the accounts included in analytics.
 */
export function SpendingByPayeeReport({ defaultPeriod = 'thisYear' }: SpendingByPayeeReportProps) {
  const [period, setPeriod] = useState<PeriodKey>(defaultPeriod);
  const [selectedCurrency, setSelectedCurrency] = useState<string>();
  const [showAll, setShowAll] = useState(false);
  // Hovering a slice emphasizes all of its rows, hovering a row only that row and its slice
  const [chartSlice, setChartSlice] = useState<number | null>(null);
  const [listSlice, setListSlice] = useState<number | null>(null);
  const [selectedRow, setSelectedRow] = useState<PayeeRow | null>(null);
  const palette = SLICE_PALETTES[useComputedColorScheme('light')];
  const theme = useMantineTheme();
  const stacked = useMediaQuery(`(max-width: ${theme.breakpoints.md})`);
  const { ref: bodyRef, width: bodyWidth } = useElementSize();
  const [slicesHeight, setSlicesHeight] = useState(0);

  // The days only change at midnight, so the query isn't sent again in between
  const now = useNow();
  const { from, to } = periodDays(period, now);
  const { data, previousData, loading, error } = useQuery(GetSpendingByPayee, {
    variables: { from, to },
    context: { notifyOnError: false },
  });

  // The previous period stays visible while the next one loads
  const spending = (data ?? previousData)?.spendingByPayee ?? [];
  const series = spending.find((entry) => entry.currency === selectedCurrency) ?? spending[0];
  const payees = series?.payees;
  // The list shows the same payees as the chart, unless all of them are shown
  const slices = useMemo(() => foldPayees(payees ?? [], SLICE_PAYEES), [payees]);
  const colors = useMemo(() => sliceColors(slices, palette), [slices, palette]);
  const rows = useMemo(
    () => (showAll ? foldPayees(payees ?? [], Infinity) : slices),
    [payees, showAll, slices]
  );
  // The rows past the chart's payees are part of its last slice, "Other payees"
  const sliceOfRow = rows.map((_, index) => Math.min(index, slices.length - 1));
  const currency = series?.currency ?? null;
  const total = series?.total ?? 0;
  const canFold = (payees?.length ?? 0) > slices.length;

  // "Other payees" isn't a payee of its own, so picking it shows the payees it folds
  const selectRow = (row: PayeeRow) =>
    row.otherPayees > 0 ? setShowAll(true) : setSelectedRow(row);
  // While its transactions are open, the picked payee's slice stays emphasized, "Other" for a payee it folds
  const pickedSlice = selectedRow
    ? slices.findIndex((slice) => rowKey(slice) === rowKey(selectedRow))
    : null;
  const selectedSlice = pickedSlice === -1 ? slices.length - 1 : pickedSlice;

  // Beside the list, the chart is as tall as the rows of its slices, so it doesn't grow when all payees are shown
  const chartSize = Math.max(CHART_MIN_SIZE, Math.min(slicesHeight, bodyWidth * CHART_MAX_WIDTH));

  return (
    <Stack gap="lg">
      <Group justify="space-between" align="flex-start">
        <Stack gap={6}>
          <Text size="sm" fw={600} tt="uppercase" c="dimmed" style={{ letterSpacing: '0.05em' }}>
            Spending by payee
          </Text>
          <Text size="sm" c="dimmed">
            {formatPeriod({ from, to })}
          </Text>
        </Stack>

        <Group gap="xs" justify="flex-end">
          {spending.length > 1 && (
            <SegmentedControl
              size="sm"
              radius="md"
              aria-label="Currency"
              value={series?.currency}
              onChange={setSelectedCurrency}
              data={spending.map((entry) => entry.currency)}
            />
          )}
          <SegmentedControl
            size="sm"
            radius="md"
            aria-label="Period"
            value={period}
            onChange={(value) => setPeriod(value as PeriodKey)}
            data={PERIOD_OPTIONS}
          />
        </Group>
      </Group>

      {error ? (
        <Alert color="red" icon={<IconAlertCircle size={16} />} title="Failed to load spending">
          {error.message}
        </Alert>
      ) : !series ? (
        <Center h={CHART_HEIGHT}>
          {loading ? (
            <Loader size="sm" />
          ) : (
            <Text size="sm" c="dimmed">
              No money was spent in this period.
            </Text>
          )}
        </Center>
      ) : (
        <div
          ref={bodyRef}
          className={classes.body}
          aria-busy={loading}
          style={{ opacity: loading ? 0.6 : 1, transition: 'opacity 150ms ease' }}
        >
          <PayeeSpendingDonut
            slices={slices}
            colors={colors}
            palette={palette}
            total={total}
            currency={currency}
            highlighted={selectedSlice ?? chartSlice ?? listSlice}
            onHover={setChartSlice}
            onSelect={(index) => selectRow(slices[index])}
            summary={{
              title: 'Total spending',
              value: formatMoney(total, currency),
              caption: pluralize(payees?.length ?? 0, 'payee'),
            }}
            width={stacked ? '100%' : chartSize}
            height={stacked ? CHART_HEIGHT : chartSize}
          />
          <Stack gap="sm">
            <PayeeSpendingList
              rows={rows}
              total={total}
              currency={currency}
              sliceOfRow={sliceOfRow}
              sliceColors={colors}
              highlightedSlice={chartSlice}
              onHoverSlice={setListSlice}
              onSelectRow={selectRow}
              measuredRows={slices.length}
              onMeasure={setSlicesHeight}
            />
            {canFold && (
              <Anchor
                component="button"
                size="sm"
                onClick={() => setShowAll((value) => !value)}
                style={{ alignSelf: 'flex-start' }}
              >
                {showAll ? 'Show fewer payees' : `Show all ${payees?.length} payees`}
              </Anchor>
            )}
          </Stack>
        </div>
      )}

      {currency && (
        <PayeeTransactionsDrawer
          payee={selectedRow}
          currency={currency}
          period={{ from, to }}
          onClose={() => setSelectedRow(null)}
        />
      )}
    </Stack>
  );
}
