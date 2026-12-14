import {
  Alert,
  Image,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Share from 'react-native-share';

import Icon, { type IconName } from '../components/Icon';
import type { RootStackScreenProps } from '../navigation/types';
import { deletePhoto, toFileUri } from '../services/photoStore';
import { colors, typography } from '../theme';

export async function sharePhoto(path: string) {
  try {
    await Share.open({
      url: toFileUri(path),
      type: 'image/jpeg',
      failOnCancel: false,
    });
  } catch {
    // The share sheet reports dismissals as errors on some platforms.
  }
}

type ActionProps = { icon: IconName; label: string; onPress: () => void };

function Action({ icon, label, onPress }: ActionProps) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={styles.action}
    >
      <Icon name={icon} size={22} color={colors.dark.onSurface} />
      <Text style={styles.actionLabel}>{label}</Text>
    </Pressable>
  );
}

function PhotoViewerScreen({
  navigation,
  route,
}: RootStackScreenProps<'PhotoViewer'>) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { path } = route.params;

  const confirmDelete = () => {
    Alert.alert(t('viewer.deleteTitle'), t('viewer.deleteBody'), [
      { text: t('viewer.cancel'), style: 'cancel' },
      {
        text: t('viewer.delete'),
        style: 'destructive',
        onPress: async () => {
          await deletePhoto(path);
          navigation.goBack();
        },
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <View style={[styles.topBar, { paddingTop: 8 + insets.top }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('viewer.close')}
          hitSlop={8}
          onPress={() => navigation.goBack()}
          style={styles.close}
        >
          <Icon name="close" size={22} color={colors.dark.onSurface} />
        </Pressable>
      </View>
      <Image
        accessibilityIgnoresInvertColors
        source={{ uri: toFileUri(path) }}
        resizeMode="contain"
        style={styles.photo}
      />
      <View style={[styles.actions, { paddingBottom: 16 + insets.bottom }]}>
        <Action
          icon="share"
          label={t('viewer.share')}
          onPress={() => sharePhoto(path)}
        />
        <Action
          icon="delete"
          label={t('viewer.delete')}
          onPress={confirmDelete}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.dark.background,
    flex: 1,
  },
  topBar: {
    flexDirection: 'row',
    paddingBottom: 8,
    paddingHorizontal: 12,
  },
  close: {
    alignItems: 'center',
    backgroundColor: colors.dark.control,
    borderRadius: 9999,
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
  photo: {
    flex: 1,
  },
  actions: {
    backgroundColor: colors.dark.chrome,
    borderTopColor: colors.dark.outlineFaint,
    borderTopWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: 12,
  },
  action: {
    alignItems: 'center',
    gap: 4,
    minWidth: 80,
    paddingVertical: 4,
  },
  actionLabel: {
    ...typography.labelMedium,
    color: colors.dark.onSurfaceVariant,
  },
});

export default PhotoViewerScreen;
