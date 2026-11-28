import { render } from '@test-utils';
import { formatDate } from '@utility';
import * as echarts from 'echarts/core';
import { NetWorthLineChart } from './NetWorthLineChart';

/** One point on the first day of each month of 2026. */
function monthlyPoints(values: number[]) {
  return values.map((value, index) => ({ date: new Date(2026, index, 1), value }));
}

const chartMock = vi.hoisted(() => ({
  setOption: vi.fn(),
  resize: vi.fn(),
  dispose: vi.fn(),
}));

vi.mock('echarts/core', () => ({
  use: vi.fn(),
  init: vi.fn(() => chartMock),
  graphic: {
    LinearGradient: class {
      constructor(...args: unknown[]) {
        Object.assign(this, { args });
      }
    },
  },
}));

describe('NetWorthLineChart', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('initializes ECharts and applies axis/series options', () => {
    const points = monthlyPoints([12400, 12950, 13100, 13820, 14210, 14940]);
    render(<NetWorthLineChart points={points} />);

    expect(echarts.init).toHaveBeenCalledTimes(1);
    expect(chartMock.setOption).toHaveBeenCalledWith(
      expect.objectContaining({
        xAxis: expect.objectContaining({
          data: points.map((point) => formatDate(point.date)),
        }),
        yAxis: expect.objectContaining({
          min: 12000,
          max: 16000,
          interval: 1000,
          splitNumber: 4,
        }),
        series: [
          expect.objectContaining({
            name: 'Combined Accounts',
            data: [12400, 12950, 13100, 13820, 14210, 14940],
            type: 'line',
          }),
        ],
      })
    );
  });

  it('resizes chart on window resize and disposes on unmount', () => {
    const { unmount } = render(<NetWorthLineChart points={monthlyPoints([12000, 13000])} />);

    window.dispatchEvent(new Event('resize'));
    expect(chartMock.resize).toHaveBeenCalledTimes(1);

    unmount();
    expect(chartMock.dispose).toHaveBeenCalledTimes(1);
  });

  it('does not initialize chart when data is empty', () => {
    render(<NetWorthLineChart points={[]} />);
    expect(echarts.init).not.toHaveBeenCalled();
  });
});
