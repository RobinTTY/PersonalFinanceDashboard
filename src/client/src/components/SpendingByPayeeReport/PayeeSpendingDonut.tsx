import { useEffect, useRef } from 'react';
import { formatMoney } from '@utility';
import { PieChart } from 'echarts/charts';
import * as echarts from 'echarts/core';
import { SVGRenderer } from 'echarts/renderers';
import type { SlicePalette } from './utility/sliceColors';
import { formatShare, PayeeRow, rowName } from './utility/spendingByPayee';

// Only the used parts of ECharts end up in the bundle
echarts.use([PieChart, SVGRenderer]);

// The most characters of a payee's name that fit into the middle of the chart
const CENTER_LABEL_CHARS = 18;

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
  height?: number;
}

/**
 * A donut chart of the share of each payee in the spending. Hovering a slice shows its figures in the middle.
 */
export function PayeeSpendingDonut({
  slices,
  colors,
  palette,
  total,
  currency,
  highlighted,
  onHover,
  height = 240,
}: PayeeSpendingDonutProps) {
  const chartContainerRef = useRef<HTMLDivElement | null>(null);
  const chartRef = useRef<echarts.ECharts | null>(null);
  const onHoverRef = useRef(onHover);

  useEffect(() => {
    onHoverRef.current = onHover;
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
      series: [
        {
          type: 'pie',
          // Leaves room for a hovered slice to grow
          radius: ['62%', '92%'],
          avoidLabelOverlap: false,
          startAngle: 90,
          itemStyle: { borderColor: palette.surface, borderWidth: 2, borderRadius: 4 },
          label: {
            show: false,
            position: 'center',
            formatter: (params: { dataIndex: number }) => {
              const slice = slices[params.dataIndex];
              return [
                `{name|${truncate(rowName(slice), CENTER_LABEL_CHARS)}}`,
                `{amount|${formatMoney(slice.amount, currency)}}`,
                `{share|${formatShare(slice.amount, total)}}`,
              ].join('\n');
            },
            rich: {
              name: { fontSize: 12, color: palette.inkMuted },
              amount: { fontSize: 16, fontWeight: 700, color: palette.inkStrong, padding: [4, 0] },
              share: { fontSize: 12, color: palette.inkMuted },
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
  }, [slices, colors, palette, total, currency]);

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

  // The list beside the chart carries the same figures for assistive technology
  return <div ref={chartContainerRef} aria-hidden style={{ width: '100%', height }} />;
}

function truncate(text: string, length: number): string {
  return text.length > length ? `${text.slice(0, length - 1).trimEnd()}…` : text;
}
