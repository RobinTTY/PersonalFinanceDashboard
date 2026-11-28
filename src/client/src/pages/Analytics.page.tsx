import { Card, Stack } from '@mantine/core';
import { SpendingByPayeeReport } from '@/components/SpendingByPayeeReport/SpendingByPayeeReport';

export function AnalyticsPage() {
  return (
    <Stack>
      <Card withBorder radius="md" padding="lg">
        <SpendingByPayeeReport />
      </Card>
    </Stack>
  );
}
