import { ComponentPreview } from '../storybook/ComponentPreview';
import { NetWorthLineChart } from './NetWorthLineChart';

export default { title: 'Dashboard/NetWorthLineChart' };

const values = [12400, 12950, 13100, 13820, 14210, 14940];

export function Usage() {
  return (
    <ComponentPreview canvas={{ center: true, maxWidth: 720 }} withSpacing>
      <NetWorthLineChart
        points={values.map((value, index) => ({ date: new Date(2026, index, 1), value }))}
        currency="EUR"
      />
    </ComponentPreview>
  );
}
