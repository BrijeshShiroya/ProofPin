import { useState, type ReactNode } from 'react';
import { Pressable, StatusBar, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import PreviewIcon from '../../assets/icons/preview.svg';
import Icon, { type IconName } from '../../components/Icon';
import { colors, fonts, shadows, typography } from '../../theme';
import { SAMPLE_LOCATION_STAMP } from './sampleData';

const TOOLBAR = [
  { icon: 'timer', label: 'camera.timer' },
  { icon: 'flash_off', label: 'camera.flash' },
  { icon: 'note_add', label: 'camera.note' },
  { icon: 'grid_on', label: 'camera.grid', filled: true },
  { icon: 'cameraswitch', label: 'camera.switchCamera' },
  { icon: 'settings', label: 'camera.settings', filled: true },
] as const satisfies readonly {
  icon: IconName;
  label: string;
  filled?: boolean;
}[];

const ZOOM_LEVELS = ['0.6x', '1x', '2x'] as const;
type ZoomLevel = (typeof ZOOM_LEVELS)[number];

const MODES = ['share', 'photo', 'video', 'reports'] as const;
type Mode = (typeof MODES)[number];

type ActionProps = {
  label: string;
  icon?: IconName;
  filled?: boolean;
  badge?: number;
  children?: ReactNode;
};

function BottomAction({ label, icon, filled, badge, children }: ActionProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      style={styles.action}
    >
      <View style={styles.actionIcon}>
        {children ??
          (icon && (
            <Icon
              filled={filled}
              name={icon}
              size={18}
              color={colors.dark.onSurface}
            />
          ))}
        {badge !== undefined && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{badge}</Text>
          </View>
        )}
      </View>
      <Text style={styles.actionLabel}>{label}</Text>
    </Pressable>
  );
}

function CameraScreen() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const [gridOn, setGridOn] = useState(true);
  const [zoom, setZoom] = useState<ZoomLevel>('1x');
  const [mode, setMode] = useState<Mode>('photo');
  const stamp = SAMPLE_LOCATION_STAMP;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <View style={[styles.toolbar, { paddingTop: 8 + insets.top }]}>
        {TOOLBAR.map(item => {
          const { icon, label } = item;
          const isGrid = icon === 'grid_on';
          const active = isGrid && gridOn;
          return (
            <Pressable
              key={icon}
              accessibilityRole={isGrid ? 'switch' : 'button'}
              accessibilityLabel={t(label)}
              accessibilityState={isGrid ? { checked: gridOn } : undefined}
              onPress={isGrid ? () => setGridOn(on => !on) : undefined}
              style={styles.toolbarButton}
            >
              <Icon
                filled={'filled' in item}
                name={icon}
                size={18}
                color={active ? colors.accent : colors.dark.onSurface}
              />
            </Pressable>
          );
        })}
      </View>

      <View style={styles.viewfinder}>
        {gridOn && (
          <View style={styles.grid} pointerEvents="none">
            <View
              style={[styles.gridLine, styles.gridVertical, styles.gridV1]}
            />
            <View
              style={[styles.gridLine, styles.gridVertical, styles.gridV2]}
            />
            <View
              style={[styles.gridLine, styles.gridHorizontal, styles.gridH1]}
            />
            <View
              style={[styles.gridLine, styles.gridHorizontal, styles.gridH2]}
            />
          </View>
        )}

        <View style={styles.topChips}>
          <View style={[styles.chip, styles.gpsChip]}>
            <View style={styles.gpsDot} />
            <Text style={styles.monoText}>
              {t('camera.gpsLocked', { accuracy: stamp.accuracyMeters })}
            </Text>
          </View>
          <View style={styles.chip}>
            <Text style={styles.monoText}>{t('camera.aspectRatio')}</Text>
          </View>
        </View>

        <View style={styles.bottomOverlay}>
          <View style={styles.zoomRow}>
            <View style={styles.zoomPill}>
              {ZOOM_LEVELS.map(level => {
                const selected = level === zoom;
                return (
                  <Pressable
                    key={level}
                    accessibilityRole="radio"
                    accessibilityState={{ selected }}
                    onPress={() => setZoom(level)}
                    style={[styles.zoomOption, selected && styles.zoomSelected]}
                  >
                    <Text
                      style={[
                        styles.monoText,
                        selected && styles.zoomSelectedText,
                      ]}
                    >
                      {level}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View style={styles.stampGroup}>
            <View style={styles.watermark}>
              <Icon
                filled
                name="photo_camera"
                size={12}
                weight="regular"
                color={colors.accent}
              />
              <Text style={styles.watermarkText}>{t('camera.watermark')}</Text>
            </View>
            <View style={styles.stampCard}>
              <View style={styles.thumbnail} />
              <View style={styles.stampText}>
                <Text numberOfLines={1} style={styles.place}>
                  {stamp.place}
                </Text>
                <Text numberOfLines={1} style={styles.address}>
                  {stamp.address}
                </Text>
                <Text numberOfLines={1} style={styles.monoText}>
                  {t('camera.latLong', {
                    lat: stamp.latitude.toFixed(6),
                    long: stamp.longitude.toFixed(6),
                  })}
                </Text>
                <Text
                  numberOfLines={1}
                  style={[styles.monoText, styles.monoMuted]}
                >
                  {stamp.timestamp}
                </Text>
                <Text numberOfLines={1} style={styles.address}>
                  {t('camera.notePrefix', { note: stamp.note })}
                </Text>
              </View>
            </View>
          </View>
        </View>
      </View>

      <View style={[styles.controls, { paddingBottom: 16 + insets.bottom }]}>
        <View style={styles.modes}>
          {MODES.map(item => {
            const selected = item === mode;
            return (
              <Pressable
                key={item}
                accessibilityRole="tab"
                accessibilityState={{ selected }}
                onPress={() => setMode(item)}
                style={[styles.mode, selected && styles.modeSelected]}
              >
                <Text
                  style={[
                    styles.modeLabel,
                    selected && styles.modeLabelSelected,
                  ]}
                >
                  {t(`camera.modes.${item}`)}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.actions}>
          <BottomAction label={t('camera.preview')}>
            <View style={styles.previewButton}>
              <PreviewIcon width={16} height={16} />
            </View>
          </BottomAction>
          <BottomAction
            label={t('camera.editArea')}
            filled
            icon="edit_location_alt"
          />
          <View style={styles.shutterSlot}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('camera.shutter')}
              style={({ pressed }) => [
                styles.shutter,
                pressed && styles.shutterPressed,
              ]}
            >
              <View style={styles.shutterInner} />
            </Pressable>
          </View>
          <BottomAction label={t('camera.storage')} icon="folder" />
          <BottomAction
            label={t('camera.template')}
            icon="dashboard"
            badge={1}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.dark.background,
    flex: 1,
  },
  toolbar: {
    backgroundColor: colors.dark.chromeTranslucent,
    borderBottomColor: colors.dark.outlineFaint,
    borderBottomWidth: 1,
    flexDirection: 'row',
    paddingBottom: 9,
    paddingHorizontal: 12,
  },
  toolbarButton: {
    alignItems: 'center',
    borderRadius: 9999,
    flex: 1,
    height: 44,
    justifyContent: 'center',
  },
  viewfinder: {
    backgroundColor: colors.dark.viewfinder,
    flex: 1,
    justifyContent: 'space-between',
    minHeight: 420,
    overflow: 'hidden',
  },
  grid: {
    ...StyleSheet.absoluteFill,
  },
  gridLine: {
    backgroundColor: '#E2E2E81F',
    position: 'absolute',
  },
  gridVertical: {
    bottom: 0,
    top: 0,
    width: StyleSheet.hairlineWidth,
  },
  gridHorizontal: {
    height: StyleSheet.hairlineWidth,
    left: 0,
    right: 0,
  },
  gridV1: { left: '33.33%' },
  gridV2: { left: '66.66%' },
  gridH1: { top: '33.33%' },
  gridH2: { top: '66.66%' },
  topChips: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingTop: 12,
  },
  chip: {
    backgroundColor: colors.dark.overlayStrong,
    borderColor: colors.dark.outlineSoft,
    borderRadius: 9999,
    borderWidth: 1,
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  gpsChip: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 4,
  },
  gpsDot: {
    backgroundColor: colors.accent,
    borderRadius: 9999,
    height: 8,
    width: 8,
  },
  monoText: {
    ...typography.mono,
    color: colors.dark.onSurface,
  },
  monoMuted: {
    color: colors.dark.onSurfaceVariant,
  },
  bottomOverlay: {
    gap: 8,
    paddingBottom: 12,
    paddingHorizontal: 12,
  },
  zoomRow: {
    alignItems: 'center',
  },
  zoomPill: {
    backgroundColor: colors.dark.overlay,
    borderColor: colors.dark.outlineSoft,
    borderRadius: 9999,
    borderWidth: 1,
    boxShadow: shadows.raised,
    flexDirection: 'row',
    gap: 4,
    padding: 5,
  },
  zoomOption: {
    alignItems: 'center',
    borderRadius: 9999,
    height: 32,
    justifyContent: 'center',
    width: 36,
  },
  zoomSelected: {
    backgroundColor: colors.accent,
  },
  zoomSelectedText: {
    color: colors.onAccentStrong,
  },
  stampGroup: {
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
  stampCard: {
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
    width: 64,
  },
  stampText: {
    flex: 1,
    gap: 2,
  },
  place: {
    color: colors.dark.onSurface,
    fontFamily: fonts.outfitSemiBold,
    fontSize: 14,
    lineHeight: 20,
  },
  address: {
    ...typography.bodySmall,
    color: colors.dark.onSurfaceVariant,
  },
  controls: {
    backgroundColor: colors.dark.chrome,
    borderTopColor: colors.dark.outlineFaint,
    borderTopWidth: 1,
    gap: 12,
    paddingHorizontal: 12,
    paddingTop: 13,
  },
  modes: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'center',
  },
  mode: {
    borderRadius: 9999,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  modeSelected: {
    backgroundColor: colors.accent,
    paddingHorizontal: 12,
  },
  modeLabel: {
    ...typography.labelMedium,
    color: colors.dark.onSurfaceVariant,
    textAlign: 'center',
    textTransform: 'uppercase',
  },
  modeLabelSelected: {
    color: colors.onAccentStrong,
  },
  actions: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 4,
  },
  action: {
    alignItems: 'center',
    borderRadius: 8,
    gap: 4,
    minWidth: 60,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  actionIcon: {
    alignItems: 'center',
    borderRadius: 9999,
    height: 36,
    justifyContent: 'center',
    width: 36,
  },
  actionLabel: {
    ...typography.labelMedium,
    color: colors.dark.onSurfaceVariant,
    textAlign: 'center',
  },
  previewButton: {
    alignItems: 'center',
    backgroundColor: colors.dark.control,
    borderColor: colors.dark.outlineStrong,
    borderRadius: 9999,
    borderWidth: 1,
    height: 36,
    justifyContent: 'center',
    width: 36,
  },
  badge: {
    alignItems: 'center',
    backgroundColor: colors.error,
    borderRadius: 9999,
    height: 16,
    justifyContent: 'center',
    minWidth: 16,
    paddingHorizontal: 4,
    position: 'absolute',
    right: -2,
    top: -2,
  },
  badgeText: {
    color: colors.white,
    fontFamily: fonts.geistMedium,
    fontSize: 11,
    letterSpacing: 0.3,
    lineHeight: 14,
  },
  shutterSlot: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  shutter: {
    borderColor: colors.dark.onSurface,
    borderRadius: 9999,
    borderWidth: 2,
    height: 64,
    padding: 6,
    width: 64,
  },
  shutterPressed: {
    transform: [{ scale: 0.95 }],
  },
  shutterInner: {
    backgroundColor: colors.accent,
    borderRadius: 9999,
    flex: 1,
  },
});

export default CameraScreen;
