import { SLICE_PALETTES, sliceColors } from './sliceColors';
import { foldPayees } from './spendingByPayee';

const palette = SLICE_PALETTES.light;

function payees(count: number) {
  return Array.from({ length: count }, (_, index) => ({
    payee: `Payee ${index + 1}`,
    amount: 100 - index,
    transactionCount: 1,
  }));
}

describe('sliceColors', () => {
  it('colors the payees in order and "Other payees" gray', () => {
    const colors = sliceColors(foldPayees(payees(10), 2), palette);

    expect(colors).toEqual([palette.series[0], palette.series[1], palette.other]);
  });

  it('has a color for each payee that is shown without folding', () => {
    const colors = sliceColors(
      foldPayees(payees(palette.series.length), palette.series.length - 1),
      palette
    );

    expect(colors).toEqual(palette.series);
  });
});
