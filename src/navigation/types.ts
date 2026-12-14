import type { NativeStackScreenProps } from '@react-navigation/native-stack';

export type OnboardingStep = 0 | 1 | 2;

export type RootStackParamList = {
  Splash: undefined;
  /** Opened from Settings, the screen returns to Settings instead of starting onboarding. */
  Language: { fromSettings?: boolean } | undefined;
  Onboarding: { step: OnboardingStep };
  Permissions: undefined;
  Camera: undefined;
  PhotoViewer: { path: string };
  Storage: undefined;
  Settings: undefined;
  Template: undefined;
};

export type RootStackScreenProps<T extends keyof RootStackParamList> =
  NativeStackScreenProps<RootStackParamList, T>;
