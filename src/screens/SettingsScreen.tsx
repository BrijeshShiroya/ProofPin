import type { ReactNode } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import Icon from '../components/Icon';
import ScreenHeader from '../components/ScreenHeader';
import { getLanguageInfo } from '../i18n';
import type { RootStackScreenProps } from '../navigation/types';
import {
  updateCameraSettings,
  useCameraSettings,
  type PhotoQuality,
  type StampField,
  type TimeFormat,
} from '../settings/cameraSettings';
import { colors, typography } from '../theme';

const STAMP_FIELDS: StampField[] = [
  'address',
  'coordinates',
  'datetime',
  'note',
];
const QUALITIES: PhotoQuality[] = ['balanced', 'high'];
const TIME_FORMATS: TimeFormat[] = ['12h', '24h'];

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <Text accessibilityRole="header" style={styles.sectionTitle}>
        {title}
      </Text>
      <View style={styles.card}>{children}</View>
    </View>
  );
}

type SwitchRowProps = {
  label: string;
  value: boolean;
  onChange: (value: boolean) => void;
  last?: boolean;
};

function SwitchRow({ label, value, onChange, last }: SwitchRowProps) {
  return (
    <View style={[styles.row, !last && styles.rowDivider]}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Switch
        accessibilityLabel={label}
        value={value}
        onValueChange={onChange}
        trackColor={{ false: colors.outline, true: colors.primary }}
        thumbColor={colors.white}
      />
    </View>
  );
}

type ChoiceRowProps<T extends string> = {
  label: string;
  hint?: string;
  options: T[];
  value: T;
  labelFor: (option: T) => string;
  onChange: (value: T) => void;
  last?: boolean;
};

function ChoiceRow<T extends string>({
  label,
  hint,
  options,
  value,
  labelFor,
  onChange,
  last,
}: ChoiceRowProps<T>) {
  return (
    <View style={[styles.choiceRow, !last && styles.rowDivider]}>
      <View style={styles.rowText}>
        <Text style={styles.rowLabel}>{label}</Text>
        {hint ? <Text style={styles.rowHint}>{hint}</Text> : null}
      </View>
      <View style={styles.segmented} accessibilityRole="radiogroup">
        {options.map(option => {
          const selected = option === value;
          return (
            <Pressable
              key={option}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              onPress={() => onChange(option)}
              style={[styles.segment, selected && styles.segmentSelected]}
            >
              <Text
                style={[
                  styles.segmentLabel,
                  selected && styles.segmentLabelSelected,
                ]}
              >
                {labelFor(option)}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

function SettingsScreen({ navigation }: RootStackScreenProps<'Settings'>) {
  const { t, i18n } = useTranslation();
  const insets = useSafeAreaInsets();
  const settings = useCameraSettings();

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <ScreenHeader title={t('settings.title')} />
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: 24 + insets.bottom },
        ]}
      >
        <Section title={t('settings.stampFields')}>
          {STAMP_FIELDS.map((field, index) => (
            <SwitchRow
              key={field}
              label={t(`settings.fields.${field}`)}
              value={settings.stampFields[field]}
              last={index === STAMP_FIELDS.length - 1}
              onChange={value =>
                updateCameraSettings(current => ({
                  ...current,
                  stampFields: { ...current.stampFields, [field]: value },
                }))
              }
            />
          ))}
        </Section>

        <Section title={t('settings.general')}>
          <Pressable
            accessibilityRole="button"
            onPress={() =>
              navigation.navigate('Language', { fromSettings: true })
            }
            style={[styles.row, styles.rowDivider]}
          >
            <Text style={styles.rowLabel}>{t('settings.language')}</Text>
            <View style={styles.rowValue}>
              <Text style={styles.rowHint}>
                {getLanguageInfo(i18n.language).nativeName}
              </Text>
              <Icon
                name="chevron_right"
                size={20}
                color={colors.onSurfaceVariant}
              />
            </View>
          </Pressable>
          {Platform.OS === 'android' && (
            <SwitchRow
              label={t('settings.shutterSound')}
              value={settings.shutterSound}
              onChange={value =>
                updateCameraSettings(current => ({
                  ...current,
                  shutterSound: value,
                }))
              }
            />
          )}
          <ChoiceRow
            label={t('settings.quality')}
            hint={t(`settings.qualityHint.${settings.quality}`)}
            options={QUALITIES}
            value={settings.quality}
            labelFor={option => t(`settings.qualities.${option}`)}
            onChange={quality =>
              updateCameraSettings(current => ({ ...current, quality }))
            }
          />
          <ChoiceRow
            last
            label={t('settings.timeFormat')}
            options={TIME_FORMATS}
            value={settings.timeFormat}
            labelFor={option => t(`settings.timeFormats.${option}`)}
            onChange={timeFormat =>
              updateCameraSettings(current => ({ ...current, timeFormat }))
            }
          />
        </Section>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.background,
    flex: 1,
  },
  content: {
    gap: 20,
    padding: 20,
  },
  section: {
    gap: 8,
  },
  sectionTitle: {
    ...typography.labelMedium,
    color: colors.onSurfaceVariant,
    paddingHorizontal: 4,
    textTransform: 'uppercase',
  },
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.outlineSoft,
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
  },
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    minHeight: 56,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  rowDivider: {
    borderBottomColor: colors.outlineFaint,
    borderBottomWidth: 1,
  },
  rowText: {
    flexShrink: 1,
  },
  rowLabel: {
    ...typography.bodyLarge,
    color: colors.onSurface,
    flexShrink: 1,
  },
  rowHint: {
    ...typography.bodySmall,
    color: colors.onSurfaceVariant,
  },
  rowValue: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 4,
  },
  choiceRow: {
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  segmented: {
    backgroundColor: colors.surfaceContainerLow,
    borderColor: colors.outlineSoft,
    borderRadius: 9999,
    borderWidth: 1,
    flexDirection: 'row',
    padding: 3,
  },
  segment: {
    alignItems: 'center',
    borderRadius: 9999,
    flex: 1,
    paddingVertical: 8,
  },
  segmentSelected: {
    backgroundColor: colors.primary,
  },
  segmentLabel: {
    ...typography.labelMedium,
    color: colors.onSurfaceVariant,
  },
  segmentLabelSelected: {
    color: colors.white,
  },
});

export default SettingsScreen;
