import type { TextStyle } from 'react-native';

/** Font file names match their PostScript names, so the same family works on Android and iOS. */
export const fonts = {
  outfitSemiBold: 'Outfit-SemiBold',
  outfitBold: 'Outfit-Bold',
  geistRegular: 'Geist-Regular',
  geistMedium: 'Geist-Medium',
  geistSemiBold: 'Geist-SemiBold',
  geistMonoRegular: 'GeistMono-Regular',
  geistMonoMedium: 'GeistMono-Medium',
  symbolsSemiBold: 'MaterialSymbolsOutlined-SemiBold',
  symbolsFilledRegular: 'MaterialSymbolsOutlinedFilled-Regular',
  symbolsFilledSemiBold: 'MaterialSymbolsOutlinedFilled-SemiBold',
} as const;

export const typography = {
  displayLarge: {
    fontFamily: fonts.outfitBold,
    fontSize: 32,
    lineHeight: 38,
    letterSpacing: -0.4,
  },
  headline: {
    fontFamily: fonts.outfitBold,
    fontSize: 26,
    lineHeight: 32,
    letterSpacing: -0.25,
  },
  titleBrand: {
    fontFamily: fonts.outfitSemiBold,
    fontSize: 18,
    lineHeight: 24,
    letterSpacing: -0.1,
  },
  titleMedium: {
    fontFamily: fonts.geistSemiBold,
    fontSize: 16,
    lineHeight: 22,
  },
  bodyLarge: {
    fontFamily: fonts.geistRegular,
    fontSize: 16,
    lineHeight: 24,
  },
  bodyMedium: {
    fontFamily: fonts.geistRegular,
    fontSize: 14,
    lineHeight: 20,
  },
  bodySmall: {
    fontFamily: fonts.geistRegular,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.1,
  },
  labelLarge: {
    fontFamily: fonts.geistSemiBold,
    fontSize: 15,
    lineHeight: 20,
  },
  labelMedium: {
    fontFamily: fonts.geistMedium,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.2,
  },
  mono: {
    fontFamily: fonts.geistMonoRegular,
    fontSize: 11,
    lineHeight: 14,
  },
} satisfies Record<string, TextStyle>;
