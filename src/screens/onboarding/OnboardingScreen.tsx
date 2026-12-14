import { useState } from 'react';
import {
  Image,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  View,
  type LayoutChangeEvent,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import appIcon from '../../assets/images/app-icon.png';
import onboarding1 from '../../assets/images/onboarding-1.jpg';
import onboarding2 from '../../assets/images/onboarding-2.jpg';
import onboarding3 from '../../assets/images/onboarding-3.jpg';
import Icon from '../../components/Icon';
import PrimaryButton from '../../components/PrimaryButton';
import type {
  OnboardingStep,
  RootStackScreenProps,
} from '../../navigation/types';
import { colors, shadows, typography } from '../../theme';

const STEPS = [
  {
    title: 'onboarding.step1.title',
    body: 'onboarding.step1.body',
    image: onboarding1,
  },
  {
    title: 'onboarding.step2.title',
    body: 'onboarding.step2.body',
    image: onboarding2,
  },
  {
    title: 'onboarding.step3.title',
    body: 'onboarding.step3.body',
    image: onboarding3,
  },
] as const;

const LAST_STEP = (STEPS.length - 1) as OnboardingStep;
const HERO_ASPECT_RATIO = 3 / 4;

function StepDots({ step }: { step: OnboardingStep }) {
  const { t } = useTranslation();
  return (
    <View
      accessible
      accessibilityLabel={t('onboarding.stepLabel', {
        current: step + 1,
        total: STEPS.length,
      })}
      style={styles.dots}
    >
      {STEPS.map((_, index) => (
        <View
          key={index}
          style={[styles.dot, index === step && styles.dotActive]}
        />
      ))}
    </View>
  );
}

function OnboardingScreen({
  navigation,
  route,
}: RootStackScreenProps<'Onboarding'>) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { step } = route.params;
  const isLastStep = step === LAST_STEP;
  const [heroSize, setHeroSize] = useState<{ width: number; height: number }>();

  // The hero keeps a 3:4 ratio but shrinks on short screens instead of pushing the footer off-screen.
  const onHeroAreaLayout = ({ nativeEvent }: LayoutChangeEvent) => {
    const { width, height } = nativeEvent.layout;
    const heroWidth = Math.min(width, height * HERO_ASPECT_RATIO);
    setHeroSize({ width: heroWidth, height: heroWidth / HERO_ASPECT_RATIO });
  };

  const goToPermissions = () => navigation.navigate('Permissions');
  const goNext = () =>
    navigation.push('Onboarding', { step: (step + 1) as OnboardingStep });

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.header}>
        <View style={styles.brand}>
          <Image
            accessibilityIgnoresInvertColors
            source={appIcon}
            style={styles.brandMark}
          />
          <Text style={styles.brandName}>ProofPin</Text>
        </View>
        {!isLastStep && (
          <Pressable
            accessibilityRole="button"
            hitSlop={8}
            onPress={goToPermissions}
            style={styles.skip}
          >
            <Text style={styles.skipLabel}>{t('onboarding.skip')}</Text>
          </Pressable>
        )}
      </View>

      <View style={styles.heroArea}>
        <View style={styles.heroMeasure} onLayout={onHeroAreaLayout}>
          {heroSize && (
            <View style={[styles.hero, heroSize]}>
              <Image
                accessibilityIgnoresInvertColors
                resizeMode="contain"
                source={STEPS[step].image}
                style={styles.heroImage}
              />
            </View>
          )}
        </View>
      </View>

      <View style={[styles.footer, { paddingBottom: 24 + insets.bottom }]}>
        <View style={styles.copy}>
          <Text accessibilityRole="header" style={styles.title}>
            {t(STEPS[step].title)}
          </Text>
          <Text style={styles.body}>{t(STEPS[step].body)}</Text>
        </View>

        <View style={styles.controls}>
          <StepDots step={step} />
          {isLastStep ? (
            <PrimaryButton
              label={t('onboarding.getStarted')}
              onPress={goToPermissions}
            />
          ) : (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('onboarding.next')}
              onPress={goNext}
              style={({ pressed }) => [
                styles.nextButton,
                pressed && styles.pressed,
              ]}
            >
              <Icon name="arrow_forward" size={18} color={colors.white} />
            </Pressable>
          )}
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
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingBottom: 8,
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  brand: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  brandMark: {
    borderRadius: 8,
    height: 32,
    width: 32,
  },
  brandName: {
    ...typography.titleBrand,
    color: colors.onSurface,
  },
  skip: {
    borderRadius: 9999,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  skipLabel: {
    ...typography.labelLarge,
    color: colors.onSurfaceVariant,
  },
  heroArea: {
    flex: 1,
    paddingHorizontal: 20,
    paddingVertical: 24,
  },
  heroMeasure: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  hero: {
    backgroundColor: colors.surfaceContainer,
    borderColor: colors.outlineFaint,
    borderRadius: 28,
    borderWidth: 1,
    boxShadow: shadows.raised,
    overflow: 'hidden',
  },
  heroImage: {
    height: '100%',
    width: '100%',
  },
  footer: {
    gap: 24,
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  copy: {
    gap: 8,
  },
  title: {
    ...typography.displayLarge,
    color: colors.onSurface,
  },
  body: {
    ...typography.bodyLarge,
    color: colors.onSurfaceVariant,
  },
  controls: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  dots: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  dot: {
    backgroundColor: colors.outline,
    borderRadius: 9999,
    height: 8,
    width: 8,
  },
  dotActive: {
    backgroundColor: colors.primary,
    width: 24,
  },
  nextButton: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: 9999,
    boxShadow: shadows.card,
    height: 48,
    justifyContent: 'center',
    width: 48,
  },
  pressed: {
    opacity: 0.85,
  },
});

export default OnboardingScreen;
