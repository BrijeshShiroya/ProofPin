import { useFonts } from '@shopify/react-native-skia';

import { STAMP_FONT_FAMILIES } from './burnStamp';

const STAMP_FONTS = {
  [STAMP_FONT_FAMILIES.title]: [require('../assets/fonts/Outfit-SemiBold.ttf')],
  [STAMP_FONT_FAMILIES.body]: [require('../assets/fonts/Geist-Regular.ttf')],
  [STAMP_FONT_FAMILIES.label]: [require('../assets/fonts/Geist-Medium.ttf')],
  [STAMP_FONT_FAMILIES.mono]: [
    require('../assets/fonts/GeistMono-Regular.ttf'),
  ],
  [STAMP_FONT_FAMILIES.symbols]: [
    require('../assets/fonts/MaterialSymbolsOutlinedFilled-Regular.ttf'),
  ],
};

/** Loads the bundled fonts into Skia so the burned-in stamp matches the on-screen one. */
export function useStampFonts() {
  return useFonts(STAMP_FONTS);
}
