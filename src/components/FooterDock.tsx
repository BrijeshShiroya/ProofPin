import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, shadows } from '../theme';

/** Sticky white action area pinned to the bottom of light screens. */
function FooterDock({ children }: { children: ReactNode }) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.dock, { paddingBottom: 16 + insets.bottom }]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  dock: {
    backgroundColor: colors.surface,
    borderTopColor: colors.outlineSubtle,
    borderTopWidth: 1,
    boxShadow: shadows.card,
    gap: 12,
    paddingHorizontal: 20,
    paddingTop: 17,
  },
});

export default FooterDock;
