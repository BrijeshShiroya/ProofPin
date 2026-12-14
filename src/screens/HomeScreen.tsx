import { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  useColorScheme,
  View,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  getLanguagePreference,
  type LanguagePreference,
  setLanguagePreference,
  SUPPORTED_LANGUAGES,
} from '../i18n';

function HomeScreen() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const isDarkMode = useColorScheme() === 'dark';
  const [preference, setPreference] = useState(getLanguagePreference);

  const textColor = isDarkMode ? '#FFFFFF' : '#111111';
  const options: { value: LanguagePreference; label: string }[] = [
    { value: 'system', label: t('language.system') },
    ...SUPPORTED_LANGUAGES.map(lang => ({
      value: lang.code,
      label: lang.nativeName,
    })),
  ];

  const onSelect = (value: LanguagePreference) => {
    setPreference(value);
    setLanguagePreference(value);
  };

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: isDarkMode ? '#000000' : '#FFFFFF' },
        { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24 },
      ]}
    >
      <Text style={[styles.title, { color: textColor }]}>
        {t('home.title')}
      </Text>
      <Text style={[styles.tagline, { color: textColor }]}>
        {t('home.tagline')}
      </Text>

      <Text style={[styles.sectionTitle, { color: textColor }]}>
        {t('language.title')}
      </Text>
      {options.map(option => {
        const selected = option.value === preference;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
            onPress={() => onSelect(option.value)}
            style={[styles.option, selected && styles.optionSelected]}
          >
            <Text
              style={[
                styles.optionLabel,
                { color: selected ? '#FFFFFF' : textColor },
              ]}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 24,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
  },
  tagline: {
    fontSize: 16,
    lineHeight: 24,
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 32,
    marginBottom: 12,
  },
  option: {
    borderColor: '#888888',
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  optionSelected: {
    backgroundColor: '#1E6FD9',
    borderColor: '#1E6FD9',
  },
  optionLabel: {
    fontSize: 16,
  },
});

export default HomeScreen;
