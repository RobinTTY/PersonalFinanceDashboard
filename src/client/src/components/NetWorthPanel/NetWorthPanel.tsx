import { useMemo, useState } from 'react';
import { IconArrowDownRight, IconArrowUpRight, IconMinus } from '@tabler/icons-react';
import { formatMoney } from '@utility';
import { Badge, Group, SegmentedControl, Stack, Text } from '@mantine/core';
import { NetWorthLineChart } from '@/components/NetWorthLineChart/NetWorthLineChart';
import {
  computeChange,
  NetWorthSeries,
  RANGE_LABELS,
  RANGE_OPTIONS,
  RangeKey,
  sliceRange,
} from './utility/netWorthRange';

interface NetWorthPanelProps {
  /** The daily balances, one series per currency. The first one is shown initially. */
  history: NetWorthSeries[];
  height?: number;
  defaultRange?: RangeKey;
}

const DIRECTION = {
  up: { color: 'teal', Icon: IconArrowUpRight },
  down: { color: 'red', Icon: IconArrowDownRight },
  flat: { color: 'gray', Icon: IconMinus },
} as const;

/** Small uppercase label shown above the balance; shared with the card's other states. */
export function NetWorthLabel() {
  return (
    <Text size="sm" fw={600} tt="uppercase" c="dimmed" style={{ letterSpacing: '0.05em' }}>
      Net Worth
    </Text>
  );
}

export function NetWorthPanel({ history, height = 320, defaultRange = '3M' }: NetWorthPanelProps) {
  const [range, setRange] = useState<RangeKey>(defaultRange);
  const [selectedCurrency, setSelectedCurrency] = useState<string>();

  // Currencies aren't converted, so only one is shown at a time
  const series = history.find((entry) => currencyKey(entry) === selectedCurrency) ?? history[0];
  const currency = series?.currency ?? null;
  const points = series?.points;
  const visible = useMemo(() => sliceRange(points ?? [], range), [points, range]);
  const { current, change, changePct, direction } = useMemo(
    () => computeChange(visible),
    [visible]
  );

  const { color, Icon } = DIRECTION[direction];
  const pctLabel = changePct == null ? '—' : `${formatSigned(changePct)}%`;
  const absChange = formatMoney(change, currency, { signDisplay: 'exceptZero' });

  return (
    <Stack gap="lg">
      <Group justify="space-between" align="flex-start" wrap="nowrap">
        <Stack gap={6}>
          <NetWorthLabel />
          <Text fz={32} fw={700} lh={1.15}>
            {formatMoney(current, currency)}
          </Text>
          <Group gap="xs" align="center">
            <Badge
              color={color}
              variant="light"
              radius="sm"
              size="lg"
              leftSection={<Icon size={14} stroke={2.5} />}
            >
              {pctLabel}
            </Badge>
            <Text size="sm" c="dimmed">
              {absChange} · {RANGE_LABELS[range]}
            </Text>
          </Group>
        </Stack>

        <Group gap="xs" justify="flex-end">
          {history.length > 1 && (
            <SegmentedControl
              size="sm"
              radius="md"
              aria-label="Currency"
              value={series ? currencyKey(series) : undefined}
              onChange={setSelectedCurrency}
              data={history.map((entry) => ({
                label: entry.currency ?? 'No currency',
                value: currencyKey(entry),
              }))}
            />
          )}
          <SegmentedControl
            size="sm"
            radius="md"
            aria-label="Range"
            value={range}
            onChange={(value) => setRange(value as RangeKey)}
            data={RANGE_OPTIONS}
          />
        </Group>
      </Group>

      <NetWorthLineChart points={visible} currency={currency} height={height} />
    </Stack>
  );
}

function currencyKey(series: NetWorthSeries): string {
  return series.currency ?? '';
}

function formatSigned(value: number): string {
  return new Intl.NumberFormat(undefined, {
    maximumFractionDigits: 1,
    signDisplay: 'exceptZero',
  }).format(value);
}
