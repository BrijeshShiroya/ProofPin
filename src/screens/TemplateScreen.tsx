import { useEffect } from 'react';
import {
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useTranslation } from 'react-i18next';

import { SAMPLE_LOCATION_STAMP } from '../camera/sampleData';
import { buildStamp } from '../camera/stamp';
import StampOverlay from '../camera/StampOverlay';
import FooterDock from '../components/FooterDock';
import Icon from '../components/Icon';
import PrimaryButton from '../components/PrimaryButton';
import ScreenHeader from '../components/ScreenHeader';
import type { RootStackScreenProps } from '../navigation/types';
import {
  updateCameraSettings,
  useCameraSettings,
  type StampTemplate,
} from '../settings/cameraSettings';
import { colors, shadows, typography } from '../theme';

const TEMPLATES: StampTemplate[] = ['classic', 'compact', 'minimal'];

function TemplateScreen({ navigation }: RootStackScreenProps<'Template'>) {
  const { t, i18n } = useTranslation();
  const settings = useCameraSettings();

  useEffect(() => {
    if (!settings.templateSeen) {
      updateCameraSettings(current => ({ ...current, templateSeen: true }));
    }
  }, [settings.templateSeen]);

  const sample = SAMPLE_LOCATION_STAMP;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <ScreenHeader title={t('template.title')} />
      <ScrollView contentContainerStyle={styles.content}>
        {TEMPLATES.map(template => {
          const selected = settings.template === template;
          const model = buildStamp({
            coords: {
              latitude: sample.latitude,
              longitude: sample.longitude,
              accuracy: sample.accuracyMeters,
              altitude: null,
            },
            address: { place: sample.place, full: sample.address },
            date: new Date(),
            language: i18n.language,
            settings: { ...settings, template },
            t,
          });
          return (
            <Pressable
              key={template}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              accessibilityLabel={t(`template.names.${template}`)}
              onPress={() =>
                updateCameraSettings(current => ({ ...current, template }))
              }
              style={[styles.option, selected && styles.optionSelected]}
            >
              <View style={styles.preview}>
                <StampOverlay model={model} />
              </View>
              <View style={styles.optionFooter}>
                <View style={styles.optionText}>
                  <Text style={styles.optionTitle}>
                    {t(`template.names.${template}`)}
                  </Text>
                  <Text style={styles.optionBody}>
                    {t(`template.descriptions.${template}`)}
                  </Text>
                </View>
                {selected ? (
                  <Icon
                    filled
                    name="check_circle"
                    size={22}
                    color={colors.primary}
                  />
                ) : (
                  <View style={styles.radio} />
                )}
              </View>
            </Pressable>
          );
        })}
      </ScrollView>
      <FooterDock>
        <PrimaryButton
          label={t('template.done')}
          onPress={() => navigation.goBack()}
        />
      </FooterDock>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.background,
    flex: 1,
  },
  content: {
    gap: 12,
    padding: 20,
  },
  option: {
    backgroundColor: colors.surface,
    borderColor: colors.outlineSoft,
    borderRadius: 16,
    borderWidth: 1,
    boxShadow: shadows.card,
    overflow: 'hidden',
  },
  optionSelected: {
    borderColor: colors.primary,
    borderWidth: 2,
  },
  preview: {
    backgroundColor: colors.dark.viewfinder,
    justifyContent: 'flex-end',
    minHeight: 150,
    padding: 12,
  },
  optionFooter: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
    padding: 16,
  },
  optionText: {
    flex: 1,
    gap: 2,
  },
  optionTitle: {
    ...typography.titleMedium,
    color: colors.onSurface,
  },
  optionBody: {
    ...typography.bodySmall,
    color: colors.onSurfaceVariant,
  },
  radio: {
    borderColor: colors.outline,
    borderRadius: 9999,
    borderWidth: 2,
    height: 20,
    width: 20,
  },
});

export default TemplateScreen;
