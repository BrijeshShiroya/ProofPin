import { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import Chevron from '../assets/icons/chevron.svg';
import FooterDock from '../components/FooterDock';
import Icon from '../components/Icon';
import PrimaryButton from '../components/PrimaryButton';
import i18n, {
  getLanguageInfo,
  setLanguagePreference,
  SUPPORTED_LANGUAGES,
  type LanguageCode,
  type LanguageInfo,
} from '../i18n';
import type { RootStackScreenProps } from '../navigation/types';
import { colors, fonts, shadows, typography } from '../theme';

const englishLanguage = getLanguageInfo('en');
const indianLanguages = SUPPORTED_LANGUAGES.filter(
  lang => lang.group === 'indian',
);

function SelectionMark({ selected }: { selected: boolean }) {
  return selected ? (
    <Icon filled name="check_circle" size={22} color={colors.primary} />
  ) : (
    <View style={styles.radio} />
  );
}

type RowProps = {
  language: LanguageInfo;
  selected: boolean;
  onSelect: (code: LanguageCode) => void;
};

function IndianLanguageRow({ language, selected, onSelect }: RowProps) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      accessibilityLabel={`${language.nativeName}, ${language.englishName}`}
      onPress={() => onSelect(language.code)}
      style={[styles.languageRow, selected && styles.languageRowSelected]}
    >
      <View style={styles.rowLeading}>
        <View style={styles.scriptBadge}>
          <Text style={styles.scriptBadgeText}>{language.badge}</Text>
        </View>
        <View>
          <Text style={styles.nativeName}>{language.nativeName}</Text>
          <Text style={styles.caption}>{language.englishName}</Text>
        </View>
      </View>
      <SelectionMark selected={selected} />
    </Pressable>
  );
}

function LanguageScreen({
  navigation,
  route,
}: RootStackScreenProps<'Language'>) {
  const fromSettings = route.params?.fromSettings ?? false;
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const [selected, setSelected] = useState<LanguageCode>(
    () => getLanguageInfo(i18n.language).code,
  );
  const [indianExpanded, setIndianExpanded] = useState(true);

  const onSelect = (code: LanguageCode) => {
    setSelected(code);
    setLanguagePreference(code);
  };

  const englishSelected = selected === englishLanguage.code;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop: 16 + insets.top },
        ]}
      >
        <View style={styles.header}>
          <Text accessibilityRole="header" style={styles.title}>
            {t('language.title')}
          </Text>
          <Text style={styles.subtitle}>{t('language.subtitle')}</Text>
        </View>

        <View style={styles.options} accessibilityRole="radiogroup">
          <Pressable
            accessibilityRole="radio"
            accessibilityState={{ selected: englishSelected }}
            accessibilityLabel={englishLanguage.nativeName}
            onPress={() => onSelect(englishLanguage.code)}
            style={[
              styles.englishCard,
              englishSelected && styles.englishCardSelected,
            ]}
          >
            <View style={styles.rowLeading}>
              <View style={[styles.circleBadge, styles.englishBadge]}>
                <Text style={[styles.circleBadgeText, styles.englishBadgeText]}>
                  {englishLanguage.badge}
                </Text>
              </View>
              <View>
                <Text style={styles.cardTitle}>
                  {englishLanguage.nativeName}
                </Text>
                <Text style={styles.caption}>
                  {t('language.englishRegion')}
                </Text>
              </View>
            </View>
            <SelectionMark selected={englishSelected} />
          </Pressable>

          <View style={styles.group}>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ expanded: indianExpanded }}
              onPress={() => setIndianExpanded(expanded => !expanded)}
              style={styles.groupHeader}
            >
              <View style={styles.rowLeading}>
                <View style={[styles.circleBadge, styles.indianBadge]}>
                  <Text
                    style={[styles.circleBadgeText, styles.indianBadgeText]}
                  >
                    IN
                  </Text>
                </View>
                <View>
                  <Text style={styles.cardTitle}>
                    {t('language.indianLanguages')}
                  </Text>
                  <Text style={styles.caption}>
                    {indianLanguages.map(lang => lang.englishName).join(', ')}
                  </Text>
                </View>
              </View>
              <View style={indianExpanded && styles.chevronExpanded}>
                <Chevron width={24} height={24} />
              </View>
            </Pressable>

            {indianExpanded && (
              <View style={styles.groupBody}>
                {indianLanguages.map(language => (
                  <IndianLanguageRow
                    key={language.code}
                    language={language}
                    selected={selected === language.code}
                    onSelect={onSelect}
                  />
                ))}
              </View>
            )}
          </View>
        </View>
      </ScrollView>

      <FooterDock>
        <PrimaryButton
          showArrow
          label={t('language.continue', {
            language: getLanguageInfo(selected).nativeName,
          })}
          onPress={() =>
            fromSettings
              ? navigation.goBack()
              : navigation.navigate('Onboarding', { step: 0 })
          }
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
  scrollContent: {
    paddingBottom: 24,
  },
  header: {
    gap: 8,
    paddingBottom: 16,
    paddingHorizontal: 20,
  },
  title: {
    ...typography.headline,
    color: colors.onSurface,
  },
  subtitle: {
    ...typography.bodyMedium,
    color: colors.onSurfaceVariant,
  },
  options: {
    gap: 12,
    paddingHorizontal: 20,
  },
  englishCard: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.outlineSoft,
    borderRadius: 16,
    borderWidth: 1,
    boxShadow: shadows.card,
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 19,
  },
  // Selected borders are 1px thicker, so padding shrinks by 1px to keep the size stable.
  englishCardSelected: {
    borderColor: colors.primary,
    borderWidth: 2,
    padding: 18,
  },
  rowLeading: {
    alignItems: 'center',
    flexDirection: 'row',
    flexShrink: 1,
    gap: 12,
  },
  circleBadge: {
    alignItems: 'center',
    borderRadius: 9999,
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
  circleBadgeText: {
    fontFamily: fonts.outfitSemiBold,
    fontSize: 14,
    lineHeight: 20,
  },
  englishBadge: {
    backgroundColor: colors.primarySubtle,
  },
  englishBadgeText: {
    color: colors.primary,
  },
  indianBadge: {
    backgroundColor: colors.accentSubtle,
  },
  indianBadgeText: {
    color: colors.onAccent,
  },
  cardTitle: {
    ...typography.titleMedium,
    color: colors.onSurface,
  },
  caption: {
    ...typography.bodySmall,
    color: colors.onSurfaceVariant,
  },
  group: {
    backgroundColor: colors.surface,
    borderColor: colors.outlineSoft,
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
  },
  groupHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    minHeight: 56,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  chevronExpanded: {
    transform: [{ rotate: '180deg' }],
  },
  groupBody: {
    backgroundColor: '#F3F3F980',
    borderTopColor: colors.outlineFaint,
    borderTopWidth: 1,
    gap: 8,
    paddingBottom: 12,
    paddingHorizontal: 12,
    paddingTop: 9,
  },
  languageRow: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.outlineSoft,
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    minHeight: 56,
    paddingHorizontal: 17,
    paddingVertical: 13,
  },
  languageRowSelected: {
    borderColor: colors.primary,
    borderWidth: 2,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  scriptBadge: {
    alignItems: 'center',
    backgroundColor: colors.surfaceContainer,
    borderRadius: 8,
    height: 36,
    justifyContent: 'center',
    width: 36,
  },
  scriptBadgeText: {
    color: colors.onSurfaceVariant,
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 20,
  },
  nativeName: {
    color: colors.onSurface,
    fontSize: 16,
    fontWeight: '600',
    lineHeight: 22,
  },
  radio: {
    borderColor: colors.outline,
    borderRadius: 9999,
    borderWidth: 2,
    height: 20,
    width: 20,
  },
});

export default LanguageScreen;
