import { ComponentPreview } from '../storybook/ComponentPreview';
import { NetWorthPanel } from './NetWorthPanel';
import { NetWorthPoint } from './utility/netWorthRange';

export default { title: 'Dashboard/NetWorthPanel' };

// A year of gently trending daily points with some noise, so the range switcher
// and change indicator have realistic data to work with.
function samplePoints(start: number, growth: number): NetWorthPoint[] {
  return Array.from({ length: 365 }, (_, index) => {
    const date = new Date(2025, 6, 12);
    date.setDate(date.getDate() + index);
    const wobble = Math.sin(index / 9) * 600 + Math.sin(index / 2) * 120;
    return { date, value: Math.round(start + index * growth + wobble) };
  });
}

export function Usage() {
  return (
    <ComponentPreview canvas={{ center: true, maxWidth: 720 }} withSpacing>
      <NetWorthPanel history={[{ currency: 'EUR', points: samplePoints(8000, 12) }]} />
    </ComponentPreview>
  );
}

export function SeveralCurrencies() {
  return (
    <ComponentPreview canvas={{ center: true, maxWidth: 720 }} withSpacing>
      <NetWorthPanel
        history={[
          { currency: 'EUR', points: samplePoints(8000, 12) },
          { currency: 'USD', points: samplePoints(3000, -4) },
        ]}
      />
    </ComponentPreview>
  );
}
