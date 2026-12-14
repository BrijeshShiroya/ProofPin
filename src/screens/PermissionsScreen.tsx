import { useCallback, useEffect, useState } from 'react';
import {
  AppState,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import FooterDock from '../components/FooterDock';
import Icon, { type IconName } from '../components/Icon';
import PrimaryButton from '../components/PrimaryButton';
import type { RootStackScreenProps } from '../navigation/types';
import { markOnboardingComplete } from '../services/onboarding';
import {
  allGranted,
  checkPermissions,
  isGranted,
  requestAllPermissions,
  requestPermission,
  type AppPermission,
  type PermissionStatuses,
} from '../services/permissions';
import { colors, fonts, shadows, typography } from '../theme';

const CARDS: { permission: AppPermission; icon: IconName }[] = [
  { permission: 'camera', icon: 'photo_camera' },
  { permission: 'location', icon: 'location_on' },
];

type CardProps = {
  permission: AppPermission;
  icon: IconName;
  granted: boolean;
  onPress: (permission: AppPermission) => void;
};

function PermissionCard({ permission, icon, granted, onPress }: CardProps) {
  const { t } = useTranslation();
  const title = t(`permissions.${permission}.title`);
  const status = granted ? t('permissions.allowed') : t('permissions.needed');

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${title}, ${status}`}
      accessibilityState={{ checked: granted }}
      onPress={() => onPress(permission)}
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
    >
      <View style={styles.cardIcon}>
        <Icon filled name={icon} size={22} color={colors.primary} />
      </View>
      <View style={styles.cardText}>
        <View style={styles.cardTitleRow}>
          <Text style={styles.cardTitle}>{title}</Text>
          <View style={[styles.badge, granted && styles.badgeGranted]}>
            <Icon
              filled
              name={granted ? 'check_circle' : 'warning'}
              size={12}
              weight="regular"
              color={granted ? colors.primary : colors.onAccent}
            />
            <Text
              style={[styles.badgeLabel, granted && styles.badgeLabelGranted]}
            >
              {status}
            </Text>
          </View>
        </View>
        <Text style={styles.cardBody}>
          {t(`permissions.${permission}.body`)}
        </Text>
      </View>
    </Pressable>
  );
}

function PermissionsScreen({
  navigation,
}: RootStackScreenProps<'Permissions'>) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const [statuses, setStatuses] = useState<PermissionStatuses>();
  const [requesting, setRequesting] = useState(false);

  const refresh = useCallback(async () => {
    setStatuses(await checkPermissions());
  }, []);

  useEffect(() => {
    refresh();
    // Re-check when returning from the system settings app.
    const subscription = AppState.addEventListener('change', state => {
      if (state === 'active') {
        refresh();
      }
    });
    return () => subscription.remove();
  }, [refresh]);

  const proceed = async () => {
    await markOnboardingComplete();
    navigation.reset({ index: 0, routes: [{ name: 'Camera' }] });
  };

  const onCardPress = async (permission: AppPermission) => {
    await requestPermission(permission);
    await refresh();
  };

  const onAllow = async () => {
    if (statuses && allGranted(statuses)) {
      await proceed();
      return;
    }
    setRequesting(true);
    try {
      const result = await requestAllPermissions();
      setStatuses(result);
      if (allGranted(result)) {
        await proceed();
      }
    } finally {
      setRequesting(false);
    }
  };

  const everythingGranted = statuses ? allGranted(statuses) : false;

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
            {t('permissions.title')}
          </Text>
          <Text style={styles.subtitle}>{t('permissions.subtitle')}</Text>
        </View>

        <View style={styles.cards}>
          {CARDS.map(({ permission, icon }) => (
            <PermissionCard
              key={permission}
              permission={permission}
              icon={icon}
              granted={statuses ? isGranted(statuses[permission]) : false}
              onPress={onCardPress}
            />
          ))}
        </View>
      </ScrollView>

      <FooterDock>
        <Text style={styles.agreement}>
          {t('permissions.agreementPrefix')}
          <Text style={styles.link}>{t('permissions.terms')}</Text>
          {t('permissions.agreementJoin')}
          <Text style={styles.link}>{t('permissions.privacy')}</Text>
          {t('permissions.agreementSuffix')}
        </Text>
        <PrimaryButton
          showArrow
          disabled={requesting}
          label={
            everythingGranted
              ? t('permissions.continue')
              : t('permissions.allow')
          }
          onPress={onAllow}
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
    paddingBottom: 16,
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
  cards: {
    gap: 12,
    paddingHorizontal: 20,
  },
  card: {
    alignItems: 'flex-start',
    backgroundColor: colors.surface,
    borderColor: colors.outlineSoft,
    borderRadius: 16,
    borderWidth: 1,
    boxShadow: shadows.card,
    flexDirection: 'row',
    gap: 12,
    padding: 17,
  },
  cardPressed: {
    backgroundColor: colors.surfaceContainerLow,
  },
  cardIcon: {
    alignItems: 'center',
    backgroundColor: colors.primarySubtle,
    borderRadius: 16,
    height: 48,
    justifyContent: 'center',
    width: 48,
  },
  cardText: {
    flex: 1,
    gap: 4,
  },
  cardTitleRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'space-between',
  },
  cardTitle: {
    ...typography.titleMedium,
    color: colors.onSurface,
    flexShrink: 1,
  },
  cardBody: {
    ...typography.bodyMedium,
    color: colors.onSurfaceVariant,
  },
  badge: {
    alignItems: 'center',
    backgroundColor: colors.accentWarning,
    borderRadius: 9999,
    flexDirection: 'row',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  badgeGranted: {
    backgroundColor: colors.primarySubtle,
  },
  badgeLabel: {
    ...typography.labelMedium,
    color: colors.onAccent,
  },
  badgeLabelGranted: {
    color: colors.primary,
  },
  agreement: {
    ...typography.bodySmall,
    color: colors.onSurfaceVariant,
    textAlign: 'center',
  },
  link: {
    color: colors.primary,
    fontFamily: fonts.geistMedium,
    textDecorationLine: 'underline',
  },
});

export default PermissionsScreen;
