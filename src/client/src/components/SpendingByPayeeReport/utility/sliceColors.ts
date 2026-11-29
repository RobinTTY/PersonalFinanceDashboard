import type { PayeeRow } from './spendingByPayee';

/**
 * Per-theme slice colors. The series order keeps neighbouring slices apart for color vision deficiencies, and
 * was validated against the card surface of each theme (see the dataviz palette validator). Some light colors
 * are below 3:1 against the surface, which the list beside the chart makes up for with its labels.
 */
export const SLICE_PALETTES = {
  light: {
    series: [
      '#2a78d6',
      '#eb6834',
      '#1baf7a',
      '#eda100',
      '#e87ba4',
      '#008300',
      '#6250d6',
      '#e34948',
    ],
    other: '#868e96',
    surface: '#ffffff',
    // Mantine's text and dimmed colors
    inkStrong: '#000000',
    inkMuted: '#868e96',
  },
  dark: {
    series: [
      '#3987e5',
      '#d95926',
      '#199e70',
      '#c98500',
      '#d55181',
      '#0ca30c',
      '#9085e9',
      '#e66767',
    ],
    other: '#828282',
    surface: '#2e2e2e',
    inkStrong: '#c9c9c9',
    inkMuted: '#828282',
  },
} as const;

export type SlicePalette = (typeof SLICE_PALETTES)[keyof typeof SLICE_PALETTES];

/**
 * The most payees the chart shows before the rest are folded into "Other payees". Together with "Other", that
 * is one slice per series color.
 */
export const SLICE_PAYEES = SLICE_PALETTES.light.series.length - 1;

/**
 * Gets the color of each slice: the series colors in order, and gray for "Other payees".
 */
export function sliceColors(slices: PayeeRow[], palette: SlicePalette): string[] {
  return slices.map((slice, index) =>
    slice.otherPayees > 0 ? palette.other : palette.series[index % palette.series.length]
  );
}
