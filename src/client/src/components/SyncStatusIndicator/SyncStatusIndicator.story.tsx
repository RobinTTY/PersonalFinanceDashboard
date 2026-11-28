import { SyncState } from '@graphql-types/graphql';
import { Stack } from '@mantine/core';
import { OpenSettingsProvider } from '../SettingsModal/OpenSettingsContext';
import { ComponentPreview } from '../storybook/ComponentPreview';
import { SyncStatusAlert } from './SyncStatusAlert';
import { SyncStatusDot, SyncStatusIndicator } from './SyncStatusIndicator';

const HOUR = 60 * 60 * 1000;

// Relative to when the stories load, so the shown times stay realistic
const loadedAt = Date.now();
const hoursFromNow = (hours: number) => new Date(loadedAt + hours * HOUR);

export default { title: 'Accounts/SyncStatus' };

export function Indicator() {
  return (
    <ComponentPreview canvas={{ center: false }} withSpacing>
      <Stack align="flex-start">
        <SyncStatusIndicator
          status={{
            state: SyncState.UpToDate,
            lastSuccessfulSync: hoursFromNow(-2),
            lastError: null,
            nextRetry: null,
          }}
        />
        <SyncStatusIndicator
          status={{
            state: SyncState.Retrying,
            lastSuccessfulSync: hoursFromNow(-26),
            lastError: 'Rate limit exceeded. Too many requests',
            nextRetry: hoursFromNow(2),
          }}
        />
        <SyncStatusIndicator
          status={{
            state: SyncState.NeedsReauthentication,
            lastSuccessfulSync: hoursFromNow(-72),
            lastError: null,
            nextRetry: null,
          }}
        />
        <SyncStatusDot
          status={{
            state: SyncState.Retrying,
            lastSuccessfulSync: null,
            lastError: null,
            nextRetry: null,
          }}
        />
      </Stack>
    </ComponentPreview>
  );
}

export function Alert() {
  return (
    <OpenSettingsProvider value={() => {}}>
      <ComponentPreview canvas={{ center: false }} withSpacing>
        <SyncStatusAlert
          states={[SyncState.UpToDate, SyncState.Retrying, SyncState.NeedsReauthentication]}
        />
      </ComponentPreview>
    </OpenSettingsProvider>
  );
}
