import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, typography } from '../theme';
import Icon from './Icon';

type Props = {
  title: string;
  subtitle?: string;
  /** Optional content on the right side of the header. */
  trailing?: ReactNode;
};

/** Title bar with a back button, used by secondary light screens. */
function ScreenHeader({ title, subtitle, trailing }: Props) {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.header, { paddingTop: 8 + insets.top }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('settings.back')}
        hitSlop={8}
        onPress={() => navigation.goBack()}
        style={styles.back}
      >
        <Icon name="arrow_back" size={22} color={colors.onSurface} />
      </Pressable>
      <View style={styles.titles}>
        <Text accessibilityRole="header" style={styles.title}>
          {title}
        </Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
      {trailing}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    backgroundColor: colors.background,
    borderBottomColor: colors.outlineFaint,
    borderBottomWidth: 1,
    flexDirection: 'row',
    gap: 8,
    paddingBottom: 12,
    paddingHorizontal: 12,
  },
  back: {
    alignItems: 'center',
    borderRadius: 9999,
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
  titles: {
    flex: 1,
  },
  title: {
    ...typography.titleBrand,
    color: colors.onSurface,
  },
  subtitle: {
    ...typography.bodySmall,
    color: colors.onSurfaceVariant,
  },
});

export default ScreenHeader;
