import { StyleSheet, Text, type StyleProp, type TextStyle } from 'react-native';

import { fonts } from '../theme';

/**
 * Material Symbols Outlined codepoints (from the font's official codepoints file).
 *
 * The bundled MaterialSymbols*.ttf files are subset to exactly these glyphs to
 * keep the app small. When adding an icon, re-subset from the full upstream fonts:
 *   pyftsubset <full>.ttf --unicodes=<all codepoints below> --layout-features='*' --output-file=<file>.ttf
 */
const GLYPHS = {
  arrow_back: '\ue5c4',
  arrow_forward: '\ue5c8',
  cameraswitch: '\uefeb',
  check: '\ue668',
  check_circle: '\uf0be',
  chevron_right: '\ue5cc',
  close: '\ue5cd',
  dashboard: '\ue871',
  delete: '\ue92e',
  edit_location_alt: '\ue1c5',
  flash_auto: '\ue3e5',
  flash_off: '\ue3e6',
  flash_on: '\ue3e7',
  folder: '\ue2c7',
  grid_on: '\ue3ec',
  location_on: '\uf1db',
  note_add: '\ue89c',
  photo_camera: '\ue412',
  photo_library: '\ue413',
  settings: '\ue8b8',
  share: '\ue80d',
  timer: '\ue425',
  timer_10_alt_1: '\uefbf',
  timer_3_alt_1: '\uefc0',
  warning: '\uf083',
} as const;

export type IconName = keyof typeof GLYPHS;

/**
 * Outlined icons use the semibold weight; filled icons come in regular and
 * semibold, matching the variants used in the design.
 */
type Props = {
  name: IconName;
  size: number;
  color: string;
  style?: StyleProp<TextStyle>;
} & (
  | { filled?: false; weight?: 'semibold' }
  | { filled: true; weight?: 'regular' | 'semibold' }
);

function fontFamilyFor(filled: boolean, weight: 'regular' | 'semibold') {
  if (!filled) {
    return fonts.symbolsSemiBold;
  }
  return weight === 'regular'
    ? fonts.symbolsFilledRegular
    : fonts.symbolsFilledSemiBold;
}

function Icon({
  name,
  size,
  color,
  filled = false,
  weight = 'semibold',
  style,
}: Props) {
  return (
    <Text
      accessible={false}
      allowFontScaling={false}
      style={[
        styles.icon,
        {
          color,
          fontSize: size,
          lineHeight: size,
          width: size,
          height: size,
          fontFamily: fontFamilyFor(filled, weight),
        },
        style,
      ]}
    >
      {GLYPHS[name]}
    </Text>
  );
}

const styles = StyleSheet.create({
  icon: {
    includeFontPadding: false,
    textAlign: 'center',
    textAlignVertical: 'center',
  },
});

export default Icon;
