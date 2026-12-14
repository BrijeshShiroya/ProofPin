import { Image, StyleSheet, Text, View } from 'react-native';

import Icon from '../components/Icon';
import { colors, fonts, shadows, typography } from '../theme';
import type { StampLine, StampModel } from './stamp';

type Props = {
  model: StampModel;
  /** Last captured photo, shown in the classic card's thumbnail slot. */
  thumbnailUri?: string | null;
  /** Shown instead of the stamp text until the first GPS fix arrives. */
  placeholder?: string;
};

function LineText({ line }: { line: StampLine }) {
  return (
    <Text numberOfLines={1} style={lineStyles[line.variant]}>
      {line.text}
    </Text>
  );
}

function Watermark({ label }: { label: string }) {
  return (
    <View style={styles.watermark}>
      <Icon
        filled
        weight="regular"
        name="photo_camera"
        size={12}
        color={colors.accent}
      />
      <Text style={styles.watermarkText}>{label}</Text>
    </View>
  );
}

function StampOverlay({ model, thumbnailUri, placeholder }: Props) {
  const lines =
    model.lines.length > 0 || !placeholder
      ? model.lines
      : [{ text: placeholder, variant: 'body' as const }];

  if (model.template === 'minimal') {
    return (
      <View style={styles.minimal}>
        {lines.map((line, index) => (
          <Text
            key={index}
            numberOfLines={1}
            style={[lineStyles.mono, styles.minimalText]}
          >
            {line.text}
          </Text>
        ))}
      </View>
    );
  }

  if (model.template === 'compact') {
    return (
      <View style={styles.group}>
        <Watermark label={model.watermark} />
        <View style={styles.compact}>
          {lines.map((line, index) => (
            <LineText key={index} line={line} />
          ))}
        </View>
      </View>
    );
  }

  return (
    <View style={styles.group}>
      <Watermark label={model.watermark} />
      <View style={styles.card}>
        <View style={styles.thumbnail}>
          {thumbnailUri && (
            <Image source={{ uri: thumbnailUri }} style={styles.thumbImage} />
          )}
        </View>
        <View style={styles.cardText}>
          {lines.map((line, index) => (
            <LineText key={index} line={line} />
          ))}
        </View>
      </View>
    </View>
  );
}

const lineStyles = StyleSheet.create({
  title: {
    color: colors.dark.onSurface,
    fontFamily: fonts.outfitSemiBold,
    fontSize: 14,
    lineHeight: 20,
  },
  body: {
    ...typography.bodySmall,
    color: colors.dark.onSurfaceVariant,
  },
  mono: {
    ...typography.mono,
    color: colors.dark.onSurface,
  },
  monoMuted: {
    ...typography.mono,
    color: colors.dark.onSurfaceVariant,
  },
});

const styles = StyleSheet.create({
  group: {
    gap: 4,
  },
  watermark: {
    alignItems: 'center',
    alignSelf: 'flex-end',
    backgroundColor: colors.dark.overlay,
    borderColor: colors.dark.outlineSoft,
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  watermarkText: {
    ...typography.labelMedium,
    color: colors.dark.onSurface,
  },
  card: {
    alignItems: 'center',
    backgroundColor: colors.dark.overlay,
    borderColor: colors.dark.outlineSoft,
    borderRadius: 16,
    borderWidth: 1,
    boxShadow: shadows.elevated,
    flexDirection: 'row',
    gap: 8,
    padding: 9,
  },
  thumbnail: {
    borderColor: colors.dark.outlineFaint,
    borderRadius: 8,
    borderWidth: 1,
    height: 64,
    overflow: 'hidden',
    width: 64,
  },
  thumbImage: {
    height: '100%',
    width: '100%',
  },
  cardText: {
    flex: 1,
    gap: 2,
  },
  compact: {
    backgroundColor: colors.dark.overlay,
    borderColor: colors.dark.outlineSoft,
    borderRadius: 9999,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  minimal: {
    alignItems: 'flex-start',
    gap: 2,
  },
  minimalText: {
    fontSize: 12,
    lineHeight: 16,
    textShadowColor: '#000000CC',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
});

export default StampOverlay;
