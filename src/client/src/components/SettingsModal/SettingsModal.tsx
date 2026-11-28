import { useState } from 'react';
import {
  IconAdjustments,
  IconBell,
  IconFileImport,
  IconInfoCircle,
  IconLink,
  IconTable,
  IconUser,
} from '@tabler/icons-react';
import { CloseButton, Modal, NavLink, ScrollArea, Text, Title } from '@mantine/core';
import { useFlushAnalyticsRefetchOnClose } from '@/components/IncludeInAnalyticsSwitch/DeferredAnalyticsRefetch';
import { AboutSection } from './sections/AboutSection/AboutSection';
import { ConnectedBanksSection } from './sections/ConnectedBanksSection/ConnectedBanksSection';
import { PreferencesSection } from './sections/PreferencesSection/PreferencesSection';
import classes from './SettingsModal.module.css';

interface SettingsItem {
  label: string;
  icon: React.FC<{ size?: number }>;
}

interface SettingsSection {
  label: string;
  items: SettingsItem[];
}

const sections: SettingsSection[] = [
  {
    label: 'Account',
    items: [
      { label: 'My Profile', icon: IconUser },
      { label: 'Preferences', icon: IconAdjustments },
      { label: 'Notifications', icon: IconBell },
    ],
  },
  {
    label: 'Application',
    items: [
      { label: 'General', icon: IconTable },
      { label: 'Import', icon: IconFileImport },
      { label: 'Connected Banks', icon: IconLink },
    ],
  },
  {
    label: 'Other',
    items: [{ label: 'About', icon: IconInfoCircle }],
  },
];

interface SettingsModalProps {
  opened: boolean;
  onClose: () => void;
  /** The label of the section to show when the modal opens, otherwise the last shown one. */
  section?: string;
}

export function SettingsModal({ opened, onClose, section }: SettingsModalProps) {
  const [activeLabel, setActiveLabel] = useState(section ?? 'Preferences');
  const [shownFor, setShownFor] = useState({ opened, section });
  useFlushAnalyticsRefetchOnClose(opened);

  // Switches to the requested section whenever the modal is opened for one
  if (opened !== shownFor.opened || section !== shownFor.section) {
    setShownFor({ opened, section });
    if (opened && section) {
      setActiveLabel(section);
    }
  }

  return (
    <Modal.Root
      opened={opened}
      onClose={onClose}
      size={1000}
      padding={0}
      centered
      classNames={{
        content: classes.modalContent,
        body: classes.modalBody,
      }}
    >
      <Modal.Overlay />
      <Modal.Content aria-label="Settings">
        <Modal.Body>
          <ScrollArea className={classes.sidebar} h="100%">
            {sections.map((section, index) => (
              <div key={section.label}>
                <Text
                  className={classes.sectionLabel}
                  style={index === 0 ? { paddingTop: 'var(--mantine-spacing-xs)' } : undefined}
                >
                  {section.label}
                </Text>
                {section.items.map((item) => (
                  <NavLink
                    key={item.label}
                    label={item.label}
                    leftSection={<item.icon size={16} />}
                    active={activeLabel === item.label}
                    onClick={() => setActiveLabel(item.label)}
                  />
                ))}
              </div>
            ))}
          </ScrollArea>

          <div className={classes.contentArea}>
            <div className={classes.contentHeader}>
              <Title order={3}>{activeLabel}</Title>
              <CloseButton onClick={onClose} size="md" aria-label="Close" />
            </div>
            <ScrollArea className={classes.contentBody} h="100%">
              {activeLabel === 'Preferences' && <PreferencesSection />}
              {activeLabel === 'Connected Banks' && <ConnectedBanksSection />}
              {activeLabel === 'About' && <AboutSection />}
            </ScrollArea>
          </div>
        </Modal.Body>
      </Modal.Content>
    </Modal.Root>
  );
}
