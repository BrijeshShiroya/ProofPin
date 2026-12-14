import type { NativeStackScreenProps } from '@react-navigation/native-stack';

export type OnboardingStep = 0 | 1 | 2;

export type RootStackParamList = {
  Splash: undefined;
  Language: undefined;
  Onboarding: { step: OnboardingStep };
  Permissions: undefined;
  Camera: undefined;
};

export type RootStackScreenProps<T extends keyof RootStackParamList> =
  NativeStackScreenProps<RootStackParamList, T>;
