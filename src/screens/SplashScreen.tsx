import { useEffect, useRef } from 'react';
import {
  Animated,
  Easing,
  Image,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { version } from '../../package.json';
import appIcon from '../assets/images/app-icon.png';
import streetMap from '../assets/images/street-map.jpg';
import type { RootStackScreenProps } from '../navigation/types';
import { isOnboardingComplete } from '../services/onboarding';
import { allGranted, checkPermissions } from '../services/permissions';
import { colors, fonts, shadows, typography } from '../theme';

const MIN_SPLASH_MS = 1200;

async function resolveInitialRoute() {
  if (!(await isOnboardingComplete())) {
    return 'Language' as const;
  }
  try {
    return allGranted(await checkPermissions())
      ? ('Camera' as const)
      : ('Permissions' as const);
  } catch {
    return 'Permissions' as const;
  }
}

function SplashScreen({ navigation }: RootStackScreenProps<'Splash'>) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    let cancelled = false;
    const animation = Animated.timing(progress, {
      toValue: 1,
      duration: MIN_SPLASH_MS,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    });

    Promise.all([
      resolveInitialRoute(),
      new Promise<void>(resolve => animation.start(() => resolve())),
    ]).then(([route]) => {
      if (!cancelled) {
        navigation.reset({ index: 0, routes: [{ name: route }] });
      }
    });

    return () => {
      cancelled = true;
      animation.stop();
    };
  }, [navigation, progress]);

  const progressWidth = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.backdrop} pointerEvents="none">
        <Image source={streetMap} style={styles.map} resizeMode="cover" />
        <View style={styles.gradient} />
      </View>

      <View
        style={[
          styles.content,
          { paddingTop: 32 + insets.top, paddingBottom: 32 + insets.bottom },
        ]}
      >
        <View style={styles.brand}>
          <View style={styles.lockup}>
            <View style={styles.appMark}>
              <Image
                accessibilityIgnoresInvertColors
                source={appIcon}
                style={styles.appIcon}
              />
            </View>
            <View style={styles.titles}>
              <Text style={styles.title}>Proof Pin</Text>
              <Text style={styles.tagline}>{t('splash.tagline')}</Text>
            </View>
          </View>
          <View style={styles.divider} />
          <View style={styles.values}>
            <Text style={[styles.value, styles.valuePrimary]}>
              {t('splash.precise')}
            </Text>
            <Text style={[styles.value, styles.valuePrimary]}>
              {t('splash.reliable')}
            </Text>
            <Text style={styles.value}>{t('splash.authentic')}</Text>
          </View>
        </View>

        <View style={styles.footer}>
          <View
            accessibilityRole="progressbar"
            accessibilityLabel={t('splash.loading')}
            style={styles.track}
          >
            <Animated.View style={[styles.fill, { width: progressWidth }]} />
          </View>
          <Text style={styles.version}>{t('splash.version', { version })}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.background,
    flex: 1,
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
    alignItems: 'flex-start',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  map: {
    height: 1376,
    opacity: 0.25,
    width: 768,
  },
  gradient: {
    ...StyleSheet.absoluteFill,
    backgroundImage:
      'linear-gradient(to bottom, #F9F9FF66 0%, #F9F9FF00 50%, #F9F9FFB3 100%)',
  },
  content: {
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: 24,
  },
  brand: {
    alignItems: 'center',
    flex: 1,
    gap: 24,
    justifyContent: 'center',
    paddingVertical: 32,
  },
  lockup: {
    alignItems: 'center',
    gap: 16,
  },
  appMark: {
    backgroundColor: colors.primary,
    borderRadius: 20,
    boxShadow: shadows.elevated,
    height: 96,
    width: 96,
  },
  // Clipped here rather than on appMark so the shadow isn't clipped too.
  appIcon: {
    borderRadius: 20,
    height: 96,
    width: 96,
  },
  titles: {
    alignItems: 'center',
    gap: 4,
  },
  title: {
    ...typography.displayLarge,
    color: colors.onSurface,
    textAlign: 'center',
  },
  tagline: {
    ...typography.bodyLarge,
    color: colors.onSurfaceVariant,
    textAlign: 'center',
  },
  divider: {
    backgroundColor: colors.accent,
    borderRadius: 9999,
    height: 4,
    width: 48,
  },
  values: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    justifyContent: 'center',
  },
  value: {
    ...typography.titleBrand,
    color: colors.onSurface,
    textAlign: 'center',
  },
  valuePrimary: {
    color: colors.primary,
  },
  footer: {
    alignItems: 'center',
    gap: 16,
    paddingBottom: 8,
  },
  track: {
    backgroundColor: colors.surfaceContainerHigh,
    borderRadius: 9999,
    height: 6,
    overflow: 'hidden',
    width: 200,
  },
  fill: {
    backgroundColor: colors.primary,
    borderRadius: 9999,
    height: '100%',
  },
  version: {
    color: colors.onSurfaceVariant,
    fontFamily: fonts.geistMonoMedium,
    fontSize: 12,
    lineHeight: 16,
  },
});

export default SplashScreen;
