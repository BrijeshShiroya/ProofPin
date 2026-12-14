import {
  FlatList,
  Image,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import Icon from '../components/Icon';
import ScreenHeader from '../components/ScreenHeader';
import type { RootStackScreenProps } from '../navigation/types';
import { usePhotos } from '../services/photoStore';
import { colors, typography } from '../theme';

const COLUMNS = 3;
const GAP = 4;

function StorageScreen({ navigation }: RootStackScreenProps<'Storage'>) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const photos = usePhotos();
  const tileSize = (width - GAP * (COLUMNS + 1)) / COLUMNS;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <ScreenHeader
        title={t('storage.title')}
        subtitle={
          photos ? t('storage.count', { count: photos.length }) : undefined
        }
      />
      {photos && photos.length === 0 ? (
        <View style={styles.empty}>
          <Icon name="photo_library" size={40} color={colors.outline} />
          <Text style={styles.emptyText}>{t('storage.empty')}</Text>
        </View>
      ) : (
        <FlatList
          data={photos ?? []}
          keyExtractor={item => item.path}
          numColumns={COLUMNS}
          columnWrapperStyle={styles.row}
          contentContainerStyle={[
            styles.grid,
            { paddingBottom: GAP + insets.bottom },
          ]}
          renderItem={({ item }) => (
            <Pressable
              accessibilityRole="imagebutton"
              accessibilityLabel={item.name}
              onPress={() =>
                navigation.navigate('PhotoViewer', { path: item.path })
              }
            >
              <Image
                source={{ uri: item.uri }}
                style={[styles.tile, { width: tileSize, height: tileSize }]}
              />
            </Pressable>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.background,
    flex: 1,
  },
  grid: {
    gap: GAP,
    padding: GAP,
  },
  row: {
    gap: GAP,
  },
  tile: {
    backgroundColor: colors.surfaceContainer,
    borderRadius: 4,
  },
  empty: {
    alignItems: 'center',
    flex: 1,
    gap: 12,
    justifyContent: 'center',
    paddingHorizontal: 40,
  },
  emptyText: {
    ...typography.bodyMedium,
    color: colors.onSurfaceVariant,
    textAlign: 'center',
  },
});

export default StorageScreen;
