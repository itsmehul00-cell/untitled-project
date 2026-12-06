import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Image } from 'expo-image';
import { CloudOff, Play, Search, Sparkles } from 'lucide-react-native';
import { VideoItem, CATEGORIES, VIDEOS } from '@/lib/data/catalog';
import { fetchFeed } from '@/lib/data/feed';
import { useSettings } from '@/lib/settings/SettingsProvider';
import { useLibrary } from '@/lib/library/LibraryProvider';
import { useTheme } from '@/lib/theme/ThemeProvider';
import { formatDuration, formatViews } from '@/lib/utils/format';
import { VideoCard } from '@/components/video/VideoCard';
import { Chip } from '@/components/ui/Chip';
import { EmptyState, ErrorState } from '@/components/ui/StateViews';
import { VideoCardSkeleton } from '@/components/ui/Skeleton';

export default function HomeScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { settings } = useSettings();
  const { history } = useLibrary();

  const [category, setCategory] = useState('All');
  const [items, setItems] = useState<VideoItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(
    async (forceRefresh = false) => {
      setError(null);
      try {
        const page = await fetchFeed(category, {
          simulateOffline: settings.simulateOffline,
          forceRefresh,
        });
        setItems(page.items);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Something went wrong');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [category, settings.simulateOffline]
  );

  useEffect(() => {
    setLoading(true);
    void load();
  }, [load]);

  const continueWatching = useMemo(
    () =>
      history
        .filter((entry) => VIDEOS.some((v) => v.id === entry.id))
        .slice(0, 8)
        .map((entry) => ({
          entry,
          video: VIDEOS.find((v) => v.id === entry.id)!,
        })),
    [history]
  );

  const openVideo = useCallback(
    (item: VideoItem) => {
      router.push({ pathname: '/watch/[id]', params: { id: item.id } });
    },
    [router]
  );

  const header = (
    <View>
      {continueWatching.length ? (
        <View style={styles.continueBlock}>
          <View style={styles.sectionHeaderRow}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Continue watching</Text>
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.continueScroll}
          >
            {continueWatching.map(({ entry, video }) => (
              <Pressable
                key={video.id}
                onPress={() => openVideo(video)}
                style={styles.continueCard}
              >
                <View>
                  <Image
                    source={{ uri: video.thumbnail }}
                    style={styles.continueThumb}
                    contentFit="cover"
                    cachePolicy="memory-disk"
                    transition={150}
                  />
                  <View style={[styles.playBadge, { backgroundColor: colors.overlay }]}>
                    <Play color="#fff" size={16} fill="#fff" />
                  </View>
                  <View style={[styles.continueProgress, { backgroundColor: 'rgba(0,0,0,0.5)' }]}>
                    <View
                      style={[
                        styles.continueProgressFill,
                        {
                          backgroundColor: colors.accent,
                          width: `${Math.min(
                            100,
                            (entry.position / Math.max(1, video.duration)) * 100
                          )}%`,
                        },
                      ]}
                    />
                  </View>
                </View>
                <Text style={[styles.continueTitle, { color: colors.text }]} numberOfLines={2}>
                  {video.title}
                </Text>
                <Text style={[styles.continueMeta, { color: colors.textMuted }]} numberOfLines={1}>
                  {formatDuration(entry.position)} watched
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>
      ) : null}

      <View style={styles.sectionHeaderRow}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Recommended</Text>
        <Text style={[styles.sectionMeta, { color: colors.textMuted }]}>
          {items.length} videos
        </Text>
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={[styles.root, { backgroundColor: colors.bg }]}>
        <Header onSearch={() => router.push('/(tabs)/search')} />
        <View style={styles.body}>
          {[0, 1, 2, 3].map((key) => (
            <VideoCardSkeleton key={key} />
          ))}
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.root, { backgroundColor: colors.bg }]}>
      <Header onSearch={() => router.push('/(tabs)/search')} />

      <View style={styles.chipBar}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipScroll}
        >
          {CATEGORIES.map((name) => (
            <Chip
              key={name}
              label={name}
              selected={category === name}
              onPress={() => setCategory(name)}
            />
          ))}
        </ScrollView>
      </View>

      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={header}
        renderItem={({ item }) => <VideoCard item={item} onPress={() => openVideo(item)} />}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              void load(true);
            }}
            tintColor={colors.textMuted}
          />
        }
        ListEmptyComponent={
          error ? (
            <ErrorState
              icon={CloudOff}
              title="Could not load the feed"
              message={error}
              actionLabel="Try again"
              onAction={() => {
                setLoading(true);
                void load(true);
              }}
            />
          ) : (
            <EmptyState
              icon={Sparkles}
              title="Nothing here yet"
              message="No videos were found for this category."
            />
          )
        }
        ListFooterComponent={
          items.length ? (
            <View style={styles.footer}>
              <Text style={[styles.footerText, { color: colors.textFaint }]}>
                {formatViews(items.reduce((sum, v) => sum + v.views, 0))} in this selection
              </Text>
            </View>
          ) : null
        }
      />
    </View>
  );
}

function Header({ onSearch }: { onSearch: () => void }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.header, { borderBottomColor: colors.border }]}>
      <View style={styles.brandRow}>
        <View style={[styles.logoMark, { backgroundColor: colors.accent }]}>
          <Text style={styles.logoGlyph}>▶</Text>
        </View>
        <Text style={[styles.logoText, { color: colors.text }]}>Luma</Text>
      </View>
      <Pressable
        onPress={onSearch}
        hitSlop={10}
        accessibilityRole="button"
        accessibilityLabel="Search videos"
        style={styles.searchButton}
      >
        <Search color={colors.text} size={21} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logoMark: {
    width: 30,
    height: 30,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoGlyph: {
    color: '#fff',
    fontSize: 13,
    marginLeft: 2,
  },
  logoText: {
    fontSize: 20,
    fontWeight: '800',
    marginLeft: 9,
    letterSpacing: 0.3,
  },
  searchButton: {
    padding: 6,
  },
  chipBar: {
    paddingTop: 12,
  },
  chipScroll: {
    paddingHorizontal: 16,
  },
  body: {
    padding: 16,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 32,
  },
  continueBlock: {
    marginTop: 16,
    marginBottom: 8,
  },
  continueScroll: {
    paddingRight: 16,
  },
  continueCard: {
    width: 168,
    marginRight: 12,
  },
  continueThumb: {
    width: 168,
    height: 94,
    borderRadius: 12,
    backgroundColor: '#20242B',
  },
  playBadge: {
    position: 'absolute',
    right: 8,
    bottom: 8,
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  continueProgress: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 3,
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
  },
  continueProgressFill: {
    height: 3,
  },
  continueTitle: {
    fontSize: 13,
    fontWeight: '600',
    marginTop: 8,
    lineHeight: 17,
  },
  continueMeta: {
    fontSize: 11.5,
    marginTop: 2,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 20,
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '800',
  },
  sectionMeta: {
    fontSize: 12.5,
  },
  footer: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  footerText: {
    fontSize: 12,
  },
});
