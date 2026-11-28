import { render } from '@test-utils';
import { fireEvent, screen } from '@testing-library/react';
import { formatMoney } from '@utility';
import { NetWorthPanel } from './NetWorthPanel';
import { computeChange, RangeKey, sliceRange } from './utility/netWorthRange';

const chartMock = vi.hoisted(() => ({
  setOption: vi.fn(),
  resize: vi.fn(),
  dispose: vi.fn(),
}));

vi.mock('echarts', () => ({
  init: vi.fn(() => chartMock),
  graphic: {
    LinearGradient: class {},
  },
}));

// 120 daily points valued 0..119 so different ranges start from different points.
const points = Array.from({ length: 120 }, (_, index) => ({
  date: new Date(2026, 0, 1 + index),
  value: index,
}));
const history = [{ currency: 'EUR', points }];

// Mirrors the component's percentage formatting; kept locale-agnostic by reusing Intl.
function expectedPct(range: RangeKey): string {
  const pct = computeChange(sliceRange(points, range)).changePct ?? 0;
  const formatted = new Intl.NumberFormat(undefined, {
    maximumFractionDigits: 1,
    signDisplay: 'exceptZero',
  }).format(pct);
  return `${formatted}%`;
}

describe('NetWorthPanel', () => {
  it('shows the current balance and the change over the default range', () => {
    render(<NetWorthPanel history={history} />);

    // Current balance is the latest point regardless of range.
    expect(screen.getByText(formatMoney(119, 'EUR'))).toBeInTheDocument();
    // Default range is 3M.
    expect(screen.getByText(expectedPct('3M'))).toBeInTheDocument();
    expect(screen.getByText(/Past 3 months/)).toBeInTheDocument();
  });

  it('recomputes the change when a different range is selected', () => {
    render(<NetWorthPanel history={history} />);

    fireEvent.click(screen.getByText('1M'));

    // The 1M window starts later, so its percentage differs; balance is unchanged.
    expect(screen.getByText(expectedPct('1M'))).toBeInTheDocument();
    expect(screen.getByText(formatMoney(119, 'EUR'))).toBeInTheDocument();
    expect(screen.getByText(/Past month/)).toBeInTheDocument();
  });

  it('only offers a choice of currency when there are several', () => {
    render(<NetWorthPanel history={history} />);

    expect(screen.queryByRole('radiogroup', { name: 'Currency' })).not.toBeInTheDocument();
  });

  it('shows one currency at a time', () => {
    const usdPoints = points.map((point) => ({ ...point, value: point.value * 2 }));
    render(<NetWorthPanel history={[...history, { currency: 'USD', points: usdPoints }]} />);

    expect(screen.getByText(formatMoney(119, 'EUR'))).toBeInTheDocument();

    fireEvent.click(screen.getByText('USD'));

    expect(screen.getByText(formatMoney(238, 'USD'))).toBeInTheDocument();
    expect(screen.queryByText(formatMoney(119, 'EUR'))).not.toBeInTheDocument();
  });
});
