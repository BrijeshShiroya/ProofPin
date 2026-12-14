import {
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import ArrowForward from '../assets/icons/arrow-forward.svg';
import { colors, shadows, typography } from '../theme';

type Props = {
  label: string;
  onPress: () => void;
  /** Shows the trailing arrow used by full-width call-to-action buttons. */
  showArrow?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

function PrimaryButton({
  label,
  onPress,
  showArrow = false,
  disabled = false,
  style,
  testID,
}: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      testID={testID}
      style={({ pressed }) => [
        styles.button,
        showArrow && styles.large,
        (pressed || disabled) && styles.dimmed,
        style,
      ]}
    >
      <View style={styles.content}>
        <Text style={styles.label}>{label}</Text>
        {showArrow && <ArrowForward width={16} height={16} />}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: colors.primary,
    borderRadius: 9999,
    boxShadow: shadows.card,
    justifyContent: 'center',
    minHeight: 48,
    paddingHorizontal: 24,
    paddingVertical: 14,
  },
  large: {
    minHeight: 52,
    paddingVertical: 16,
  },
  dimmed: {
    opacity: 0.85,
  },
  content: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'center',
  },
  label: {
    ...typography.labelLarge,
    color: colors.white,
    textAlign: 'center',
  },
});

export default PrimaryButton;
