import { useEffect, useMemo, useRef } from 'react';
import { formatMoney } from '@utility';
import { PieChart } from 'echarts/charts';
import * as echarts from 'echarts/core';
import { SVGRenderer } from 'echarts/renderers';
import { Stack, Text, useMantineTheme } from '@mantine/core';
import type { SlicePalette } from './utility/sliceColors';
import { formatShare, PayeeRow, rowName } from './utility/spendingByPayee';

// Only the used parts of ECharts end up in the bundle
echarts.use([PieChart, SVGRenderer]);

/** The inner radius of the ring, relative to the chart's size. */
const INNER_RADIUS = 0.62;

interface PayeeSpendingDonutProps {
  /** The slices, the largest amount first and "Other" last. */
  slices: PayeeRow[];
  /** The color of each slice. */
  colors: string[];
  palette: SlicePalette;
  /** The money spent across all payees, which the shares are relative to. */
  total: number;
  /** ISO currency code of the amounts. */
  currency: string | null;
  /** The index of the slice to emphasize, e.g. while its row in the list is hovered. */
  highlighted?: number | null;
  /** Called with the index of the hovered slice, or `null` once no slice is hovered. */
  onHover?: (index: number | null) => void;
  /** Called with the index of the clicked slice. */
  onSelect?: (index: number) => void;
  /** What the middle of the chart shows while no slice is emphasized, e.g. the total. */
  summary: { title: string; value: string; caption: string };
  width?: number | string;
  height?: number;
}

/**
 * A donut chart of the share of each payee in the spending. Its middle shows the summary, or the figures of the
 * emphasized slice.
 */
export function PayeeSpendingDonut({
  slices,
  colors,
  palette,
  total,
  currency,
  highlighted,
  onHover,
  onSelect,
  summary,
  width = '100%',
  height = 240,
}: PayeeSpendingDonutProps) {
  const chartContainerRef = useRef<HTMLDivElement | null>(null);
  const chartRef = useRef<echarts.ECharts | null>(null);
  const onHoverRef = useRef(onHover);
  const onSelectRef = useRef(onSelect);
  const label = useMemo(() => centerLabelSizes(height), [height]);
  const { fontFamily } = useMantineTheme();

  useEffect(() => {
    onHoverRef.current = onHover;
    onSelectRef.current = onSelect;
  });

  useEffect(() => {
    const container = chartContainerRef.current;
    if (!container) {
      return;
    }

    const chart = echarts.init(container, undefined, { renderer: 'svg' });
    chartRef.current = chart;
    chart.on('mouseover', (params) => onHoverRef.current?.(params.dataIndex));
    chart.on('mouseout', () => onHoverRef.current?.(null));
    chart.on('click', (params) => onSelectRef.current?.(params.dataIndex));
    // Follows any change of the container's size, not only of the window's
    const observer = new ResizeObserver(() => chart.resize());
    observer.observe(container);

    return () => {
      observer.disconnect();
      chart.dispose();
      chartRef.current = null;
    };
  }, []);

  useEffect(() => {
    chartRef.current?.setOption({
      // ECharts uses its own font otherwise
      textStyle: { fontFamily },
      series: [
        {
          type: 'pie',
          // Leaves room for a hovered slice to grow
          radius: [`${INNER_RADIUS * 100}%`, '92%'],
          avoidLabelOverlap: false,
          startAngle: 90,
          itemStyle: { borderColor: palette.surface, borderWidth: 2, borderRadius: 4 },
          label: {
            show: false,
            position: 'center',
            formatter: (params: { dataIndex: number }) => {
              const slice = slices[params.dataIndex];
              const name = truncate(rowName(slice), label.nameChars);
              return [
                `{dot${params.dataIndex}|}{name|${name}}`,
                `{amount|${formatMoney(slice.amount, currency)}}`,
                `{share|${formatShare(slice.amount, total)}}`,
              ].join('\n');
            },
            rich: {
              // The dot in the slice's color ties the text to it, the text itself keeps the text colors
              ...Object.fromEntries(
                colors.map((color, index) => [
                  `dot${index}`,
                  {
                    width: label.dot,
                    height: label.dot,
                    borderRadius: label.dot / 2,
                    backgroundColor: color,
                    verticalAlign: 'middle',
                  },
                ])
              ),
              name: {
                fontSize: label.name,
                lineHeight: label.name * 1.4,
                fontWeight: 500,
                color: palette.inkStrong,
                padding: [0, 0, 0, label.dot * 0.75],
              },
              amount: {
                fontSize: label.amount,
                lineHeight: label.amount * 1.3,
                fontWeight: 700,
                color: palette.inkStrong,
              },
              share: {
                fontSize: label.share,
                lineHeight: label.share * 1.4,
                color: palette.inkMuted,
              },
            },
          },
          labelLine: { show: false },
          emphasis: { scale: true, scaleSize: 4, label: { show: true } },
          data: slices.map((slice, index) => ({
            name: rowName(slice),
            value: slice.amount,
            itemStyle: { color: colors[index] },
          })),
        },
      ],
    });
  }, [slices, colors, palette, total, currency, label, fontFamily]);

  useEffect(() => {
    const chart = chartRef.current;
    if (!chart) {
      return;
    }
    chart.dispatchAction({ type: 'downplay', seriesIndex: 0 });
    if (highlighted != null) {
      chart.dispatchAction({ type: 'highlight', seriesIndex: 0, dataIndex: highlighted });
    }
  }, [highlighted, slices]);

  const emphasized = highlighted != null;

  return (
    <div style={{ position: 'relative', width, height }}>
      {/* The list beside the chart carries the same figures for assistive technology */}
      <div ref={chartContainerRef} aria-hidden style={{ width: '100%', height: '100%' }} />
      {/* Unlike the slices' labels, the summary is text that assistive technology can read */}
      <Stack
        gap={0}
        align="center"
        justify="center"
        pos="absolute"
        inset={0}
        ta="center"
        style={{
          pointerEvents: 'none',
          opacity: emphasized ? 0 : 1,
          transition: 'opacity 150ms ease',
        }}
        aria-hidden={emphasized}
      >
        <Text fz={label.name} lh={1.4} fw={500}>
          {summary.title}
        </Text>
        <Text fz={label.amount} lh={1.3} fw={700}>
          {summary.value}
        </Text>
        <Text fz={label.share} lh={1.4} c="dimmed">
          {summary.caption}
        </Text>
      </Stack>
    </div>
  );
}

/**
 * Sizes the text in the middle of the chart to the chart, so it stays legible in a small chart and fills the
 * hole of a large one.
 */
function centerLabelSizes(chartSize: number) {
  const scale = (factor: number, min: number, max: number) =>
    Math.round(Math.min(max, Math.max(min, chartSize * factor)));
  const name = scale(0.04, 13, 16);
  const dot = Math.round(name * 0.6);
  // Leaves a margin to the ring, assuming a character is about half as wide as the font is tall
  const holeWidth = chartSize * INNER_RADIUS * 0.8;
  return {
    name,
    dot,
    amount: scale(0.064, 16, 28),
    share: scale(0.033, 12, 14),
    nameChars: Math.floor((holeWidth - dot * 1.75) / (name * 0.55)),
  };
}

function truncate(text: string, length: number): string {
  return text.length > length ? `${text.slice(0, length - 1).trimEnd()}…` : text;
}
