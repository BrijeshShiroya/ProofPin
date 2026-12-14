import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  ActivityIndicator,
  AppState,
  Image,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Camera,
  CommonResolutions,
  useCameraDevice,
  useCameraPermission,
  usePhotoOutput,
  type FlashMode,
} from 'react-native-vision-camera';

import PreviewIcon from '../../assets/icons/preview.svg';
import { captureStampedPhoto } from '../../camera/captureStampedPhoto';
import { buildStamp } from '../../camera/stamp';
import StampOverlay from '../../camera/StampOverlay';
import { useLiveLocation } from '../../camera/useLiveLocation';
import { useStampFonts } from '../../camera/useStampFonts';
import { zoomLevels } from '../../camera/zoom';
import Icon, { type IconName } from '../../components/Icon';
import PrimaryButton from '../../components/PrimaryButton';
import type { RootStackScreenProps } from '../../navigation/types';
import { usePhotos } from '../../services/photoStore';
import { useCameraSettings } from '../../settings/cameraSettings';
import { colors, fonts, shadows, typography } from '../../theme';
import { sharePhoto } from '../PhotoViewerScreen';

const FLASH_MODES: FlashMode[] = ['off', 'on', 'auto'];
const FLASH_ICONS: Record<FlashMode, IconName> = {
  off: 'flash_off',
  on: 'flash_on',
  auto: 'flash_auto',
};

const TIMER_OPTIONS = [0, 3, 10] as const;
type TimerSeconds = (typeof TIMER_OPTIONS)[number];
const TIMER_ICONS: Record<TimerSeconds, IconName> = {
  0: 'timer',
  3: 'timer_3_alt_1',
  10: 'timer_10_alt_1',
};

/** GPS fixes within this radius count as "locked". */
const LOCKED_ACCURACY_METERS = 25;

const MODES = ['share', 'photo', 'video', 'reports'] as const;
type Mode = (typeof MODES)[number];
const AVAILABLE_MODES: readonly Mode[] = ['share', 'photo'];

const nextOf = <T,>(options: readonly T[], current: T): T =>
  options[(options.indexOf(current) + 1) % options.length];

type ActionProps = {
  label: string;
  icon?: IconName;
  filled?: boolean;
  badge?: string;
  badgeLabel?: string;
  onPress: () => void;
  children?: ReactNode;
};

function BottomAction({
  label,
  icon,
  filled,
  badge,
  badgeLabel,
  onPress,
  children,
}: ActionProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={badgeLabel ? `${label}, ${badgeLabel}` : label}
      onPress={onPress}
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

/** Re-renders once per second so the stamp's clock stays current. */
function useNow(active: boolean): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    if (!active) {
      return;
    }
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, [active]);
  return now;
}

function useAppActive(): boolean {
  const [active, setActive] = useState(AppState.currentState === 'active');
  useEffect(() => {
    const subscription = AppState.addEventListener('change', state =>
      setActive(state === 'active'),
    );
    return () => subscription.remove();
  }, []);
  return active;
}

function CameraScreen({ navigation }: RootStackScreenProps<'Camera'>) {
  const { t, i18n } = useTranslation();
  const insets = useSafeAreaInsets();
  const settings = useCameraSettings();
  const isFocused = useIsFocused();
  const appActive = useAppActive();
  const isActive = isFocused && appActive;
  const { hasPermission } = useCameraPermission();

  const [position, setPosition] = useState<'back' | 'front'>('back');
  const device = useCameraDevice(position);
  const levels = useMemo(() => (device ? zoomLevels(device) : []), [device]);
  const [zoomLabel, setZoomLabel] = useState('1x');
  const zoom = (
    levels.find(level => level.label === zoomLabel) ??
    levels.find(level => level.label === '1x')
  )?.zoom;

  const [flash, setFlash] = useState<FlashMode>('off');
  const [timer, setTimer] = useState<TimerSeconds>(0);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [gridOn, setGridOn] = useState(true);
  const [mode, setMode] = useState<Mode>('photo');
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimeout = useRef<ReturnType<typeof setTimeout>>(undefined);
  const countdownInterval = useRef<ReturnType<typeof setInterval>>(undefined);

  const photoOutput = usePhotoOutput({
    targetResolution:
      settings.quality === 'high'
        ? CommonResolutions.UHD_4_3
        : CommonResolutions.QHD_4_3,
    qualityPrioritization: settings.quality === 'high' ? 'quality' : 'balanced',
    quality: 0.95,
  });
  const stampFonts = useStampFonts();
  const location = useLiveLocation(isActive);
  const now = useNow(isActive);
  const photos = usePhotos();
  const latestPhoto = photos?.[0] ?? null;

  const stamp = buildStamp({
    coords: location.coords,
    address: location.address,
    date: now,
    language: i18n.language,
    settings,
    t,
  });

  const showToast = useCallback((message: string) => {
    clearTimeout(toastTimeout.current);
    setToast(message);
    toastTimeout.current = setTimeout(() => setToast(null), 2200);
  }, []);

  useEffect(
    () => () => {
      clearTimeout(toastTimeout.current);
      clearInterval(countdownInterval.current);
    },
    [],
  );

  // Reset zoom when switching lenses, as each camera has its own zoom range.
  useEffect(() => setZoomLabel('1x'), [position]);

  const capture = async () => {
    if (!stampFonts) {
      return;
    }
    setSaving(true);
    try {
      const date = new Date();
      const result = await captureStampedPhoto({
        photoOutput,
        flashMode: device?.hasFlash ? flash : 'off',
        shutterSound: settings.shutterSound,
        quality: settings.quality,
        stamp: buildStamp({
          coords: location.coords,
          address: location.address,
          date,
          language: i18n.language,
          settings,
          t,
        }),
        coords: location.coords,
        date,
        fonts: stampFonts,
      });
      showToast(
        result.galleryError ? t('camera.savedAppOnly') : t('camera.saved'),
      );
      if (mode === 'share') {
        await sharePhoto(result.path);
      }
    } catch {
      showToast(t('camera.saveFailed'));
    } finally {
      setSaving(false);
    }
  };

  const cancelCountdown = () => {
    clearInterval(countdownInterval.current);
    setCountdown(null);
  };

  const onShutter = () => {
    if (countdown !== null) {
      cancelCountdown();
      return;
    }
    if (saving) {
      return;
    }
    if (timer === 0) {
      capture();
      return;
    }
    let remaining: number = timer;
    setCountdown(remaining);
    countdownInterval.current = setInterval(() => {
      remaining -= 1;
      if (remaining <= 0) {
        cancelCountdown();
        capture();
      } else {
        setCountdown(remaining);
      }
    }, 1000);
  };

  const comingSoon = () => showToast(t('camera.comingSoon'));

  const gpsLocked =
    location.coords !== null &&
    location.coords.accuracy <= LOCKED_ACCURACY_METERS;
  const gpsLabel = !location.coords
    ? t('camera.gpsSearching')
    : t(gpsLocked ? 'camera.gpsLocked' : 'camera.gpsWeak', {
        accuracy: Math.round(location.coords.accuracy),
      });

  const toolbar: {
    key: string;
    icon: IconName;
    label: string;
    filled?: boolean;
    active?: boolean;
    disabled?: boolean;
    onPress: () => void;
  }[] = [
    {
      key: 'timer',
      icon: TIMER_ICONS[timer],
      label: t(`camera.timerModes.${timer}`),
      active: timer !== 0,
      onPress: () => setTimer(current => nextOf(TIMER_OPTIONS, current)),
    },
    {
      key: 'flash',
      icon: FLASH_ICONS[flash],
      label: t(`camera.flashModes.${flash}`),
      active: flash !== 'off',
      disabled: !device?.hasFlash,
      onPress: () => setFlash(current => nextOf(FLASH_MODES, current)),
    },
    {
      key: 'note',
      icon: 'note_add',
      label: t('camera.note'),
      onPress: comingSoon,
    },
    {
      key: 'grid',
      icon: 'grid_on',
      label: t('camera.grid'),
      filled: true,
      active: gridOn,
      onPress: () => setGridOn(on => !on),
    },
    {
      key: 'switch',
      icon: 'cameraswitch',
      label: t('camera.switchCamera'),
      onPress: () =>
        setPosition(current => (current === 'back' ? 'front' : 'back')),
    },
    {
      key: 'settings',
      icon: 'settings',
      label: t('camera.settings'),
      filled: true,
      onPress: () => navigation.navigate('Settings'),
    },
  ];

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <View style={[styles.toolbar, { paddingTop: 8 + insets.top }]}>
        {toolbar.map(item => (
          <Pressable
            key={item.key}
            accessibilityRole="button"
            accessibilityLabel={item.label}
            accessibilityState={{
              disabled: item.disabled,
              selected: item.active,
            }}
            disabled={item.disabled}
            onPress={item.onPress}
            style={[styles.toolbarButton, item.disabled && styles.disabled]}
          >
            {item.filled ? (
              <Icon
                filled
                name={item.icon}
                size={18}
                color={item.active ? colors.accent : colors.dark.onSurface}
              />
            ) : (
              <Icon
                name={item.icon}
                size={18}
                color={item.active ? colors.accent : colors.dark.onSurface}
              />
            )}
          </Pressable>
        ))}
      </View>

      <View style={styles.viewfinder}>
        {!hasPermission ? (
          <View style={styles.message}>
            <Text style={styles.messageTitle}>
              {t('camera.noPermissionTitle')}
            </Text>
            <Text style={styles.messageBody}>
              {t('camera.noPermissionBody')}
            </Text>
            <PrimaryButton
              label={t('camera.openPermissions')}
              onPress={() => navigation.navigate('Permissions')}
            />
          </View>
        ) : device ? (
          <Camera
            style={StyleSheet.absoluteFill}
            device={device}
            isActive={isActive}
            outputs={[photoOutput]}
            zoom={zoom}
            resizeMode="cover"
            enableNativeTapToFocusGesture
            onError={() => showToast(t('camera.cameraError'))}
          />
        ) : (
          <View style={styles.message}>
            <Text style={styles.messageBody}>
              {hasPermission ? t('camera.preparing') : t('camera.noDevice')}
            </Text>
          </View>
        )}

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

        <View style={styles.topChips} pointerEvents="none">
          <View style={[styles.chip, styles.gpsChip]}>
            <View
              style={[styles.gpsDot, !gpsLocked && styles.gpsDotSearching]}
            />
            <Text style={styles.monoText}>{gpsLabel}</Text>
          </View>
          <View style={styles.chip}>
            <Text style={styles.monoText}>{t('camera.aspectRatio')}</Text>
          </View>
        </View>

        {countdown !== null && (
          <View style={styles.countdown} pointerEvents="none">
            <Text style={styles.countdownText}>{countdown}</Text>
          </View>
        )}

        <View style={styles.bottomOverlay} pointerEvents="box-none">
          {levels.length > 1 && (
            <View style={styles.zoomRow} pointerEvents="box-none">
              <View style={styles.zoomPill}>
                {levels.map(level => {
                  const selected = level.label === zoomLabel;
                  return (
                    <Pressable
                      key={level.label}
                      accessibilityRole="radio"
                      accessibilityState={{ selected }}
                      onPress={() => setZoomLabel(level.label)}
                      style={[
                        styles.zoomOption,
                        selected && styles.zoomSelected,
                      ]}
                    >
                      <Text
                        style={[
                          styles.monoText,
                          selected && styles.zoomSelectedText,
                        ]}
                      >
                        {level.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          )}
          <View pointerEvents="none">
            <StampOverlay
              model={stamp}
              thumbnailUri={latestPhoto?.uri}
              placeholder={t('camera.locating')}
            />
          </View>
        </View>

        {saving && (
          <View style={styles.savingOverlay}>
            <ActivityIndicator color={colors.accent} />
            <Text style={styles.savingText}>{t('camera.saving')}</Text>
          </View>
        )}
        {toast && (
          <View
            style={styles.toast}
            pointerEvents="none"
            accessibilityLiveRegion="polite"
          >
            <Text style={styles.toastText}>{toast}</Text>
          </View>
        )}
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
                onPress={() =>
                  AVAILABLE_MODES.includes(item) ? setMode(item) : comingSoon()
                }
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
          <BottomAction
            label={t('camera.preview')}
            onPress={() =>
              latestPhoto &&
              navigation.navigate('PhotoViewer', { path: latestPhoto.path })
            }
          >
            <View style={styles.previewButton}>
              {latestPhoto ? (
                <Image
                  source={{ uri: latestPhoto.uri }}
                  style={styles.previewThumb}
                />
              ) : (
                <PreviewIcon width={16} height={16} />
              )}
            </View>
          </BottomAction>
          <BottomAction
            label={t('camera.editArea')}
            filled
            icon="edit_location_alt"
            onPress={comingSoon}
          />
          <View style={styles.shutterSlot}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={
                countdown !== null
                  ? t('camera.cancelTimer')
                  : t('camera.shutter')
              }
              accessibilityState={{
                busy: saving,
                disabled: !stampFonts || !device,
              }}
              disabled={!stampFonts || !device || !hasPermission}
              onPress={onShutter}
              style={({ pressed }) => [
                styles.shutter,
                pressed && styles.shutterPressed,
                (saving || !stampFonts) && styles.disabled,
              ]}
            >
              <View style={styles.shutterInner} />
            </Pressable>
          </View>
          <BottomAction
            label={t('camera.storage')}
            icon="folder"
            onPress={() => navigation.navigate('Storage')}
          />
          <BottomAction
            label={t('camera.template')}
            icon="dashboard"
            badge={settings.templateSeen ? undefined : '1'}
            badgeLabel={
              settings.templateSeen ? undefined : t('camera.templateNew')
            }
            onPress={() => navigation.navigate('Template')}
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
  disabled: {
    opacity: 0.4,
  },
  viewfinder: {
    backgroundColor: colors.dark.viewfinder,
    flex: 1,
    justifyContent: 'space-between',
    overflow: 'hidden',
  },
  message: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    gap: 12,
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  messageTitle: {
    ...typography.titleMedium,
    color: colors.dark.onSurface,
    textAlign: 'center',
  },
  messageBody: {
    ...typography.bodyMedium,
    color: colors.dark.onSurfaceVariant,
    textAlign: 'center',
  },
  grid: {
    ...StyleSheet.absoluteFill,
  },
  gridLine: {
    backgroundColor: '#E2E2E840',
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
  gpsDotSearching: {
    backgroundColor: colors.dark.outline,
  },
  monoText: {
    ...typography.mono,
    color: colors.dark.onSurface,
  },
  countdown: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countdownText: {
    color: colors.white,
    fontFamily: fonts.outfitBold,
    fontSize: 96,
    lineHeight: 110,
    textShadowColor: '#000000AA',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 8,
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
  savingOverlay: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    backgroundColor: '#0C0E1299',
    gap: 12,
    justifyContent: 'center',
  },
  savingText: {
    ...typography.labelMedium,
    color: colors.dark.onSurface,
  },
  toast: {
    alignSelf: 'center',
    backgroundColor: colors.dark.overlay,
    borderColor: colors.dark.outlineSoft,
    borderRadius: 9999,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 8,
    position: 'absolute',
    top: 56,
  },
  toastText: {
    ...typography.labelMedium,
    color: colors.dark.onSurface,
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
    overflow: 'hidden',
    width: 36,
  },
  previewThumb: {
    height: '100%',
    width: '100%',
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
