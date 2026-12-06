import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import {
  Check,
  Download,
  History as HistoryIcon,
  Play,
  Pause as PauseIcon,
  Rss,
  Trash2,
} from 'lucide-react-native';
import { CHANNELS, VIDEOS, getChannelById, getVideoById } from '@/lib/data/catalog';
import { useLibrary } from '@/lib/library/LibraryProvider';
import { useTheme } from '@/lib/theme/ThemeProvider';
import { formatBytes, formatDuration, formatRelativeTime, formatViews } from '@/lib/utils/format';
import { Avatar } from '@/components/ui/Avatar';
import { Chip } from '@/components/ui/Chip';
import { EmptyState } from '@/components/ui/StateViews';
import { VideoRow } from '@/components/video/VideoRow';

type Segment = 'subscriptions' | 'history' | 'downloads';

export default function LibraryScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const {
    subscriptions,
    history,
    downloads,
    toggleSubscription,
    removeHistory,
    clearHistory,
    toggleDownloadPause,
    removeDownload,
  } = useLibrary();

  const [segment, setSegment] = useState<Segment>('subscriptions');

  const subscribedChannels = useMemo(
    () => CHANNELS.filter((c) => subscriptions.includes(c.id)),
    [subscriptions]
  );

  const subscriptionVideos = useMemo(
    () => VIDEOS.filter((v) => subscriptions.includes(v.channelId)),
    [subscriptions]
  );

  const openVideo = (id: string) =>
    router.push({ pathname: '/watch/[id]', params: { id } });

  return (
    <View style={[styles.root, { backgroundColor: colors.bg }]}>
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <Text style={[styles.title, { color: colors.text }]}>Library</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.segments}
        >
          <Chip
            label="Subscriptions"
            selected={segment === 'subscriptions'}
            onPress={() => setSegment('subscriptions')}
          />
          <Chip
            label="History"
            selected={segment === 'history'}
            onPress={() => setSegment('history')}
          />
          <Chip
            label="Downloads"
            selected={segment === 'downloads'}
            onPress={() => setSegment('downloads')}
          />
        </ScrollView>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {segment === 'subscriptions' ? (
          <>
            {subscribedChannels.length ? (
              subscribedChannels.map((channel) => (
                <View
                  key={channel.id}
                  style={[styles.channelRow, { borderBottomColor: colors.border }]}
                >
                  <Avatar
                    uri={channel.avatar}
                    name={channel.name}
                    size={44}
                    showVerified={channel.verified}
                  />
                  <View style={styles.channelText}>
                    <Text style={[styles.channelName, { color: colors.text }]}>{channel.name}</Text>
                    <Text style={[styles.channelMeta, { color: colors.textMuted }]}>
                      {(channel.subscribers / 1000000).toFixed(1)}M subscribers
                    </Text>
                  </View>
                  <Pressable
                    onPress={() => toggleSubscription(channel.id)}
                    style={[
                      styles.subscribeButton,
                      { backgroundColor: colors.surface, borderColor: colors.border },
                    ]}
                  >
                    <Check color={colors.text} size={15} />
                    <Text style={[styles.subscribeText, { color: colors.text }]}>Following</Text>
                  </Pressable>
                </View>
              ))
            ) : (
              <EmptyState
                icon={Rss}
                title="No subscriptions yet"
                message="Subscribe to a channel on any video and its new uploads will show up here."
              />
            )}

            {subscriptionVideos.length ? (
              <View style={styles.section}>
                <Text style={[styles.sectionTitle, { color: colors.text }]}>Latest uploads</Text>
                {subscriptionVideos.map((video) => (
                  <VideoRow
                    key={video.id}
                    item={video}
                    onPress={() => openVideo(video.id)}
                  />
                ))}
              </View>
            ) : null}
          </>
        ) : null}

        {segment === 'history' ? (
          <>
            {history.length ? (
              <>
                <View style={styles.sectionHeader}>
                  <Text style={[styles.sectionTitle, { color: colors.text }]}>
                    Recently watched
                  </Text>
                  <Pressable onPress={clearHistory} hitSlop={8} accessibilityRole="button">
                    <Text style={[styles.clearAll, { color: colors.accent }]}>Clear all</Text>
                  </Pressable>
                </View>
                {history.map((entry) => {
                  const video = getVideoById(entry.id);
                  if (!video) return null;
                  return (
                    <VideoRow
                      key={entry.id}
                      item={video}
                      onPress={() => openVideo(video.id)}
                      subtitle={`Watched ${formatRelativeTime(entry.watchedAt)} · ${formatDuration(
                        entry.position
                      )} watched · ${formatViews(video.views)}`}
                      trailing={
                        <Pressable
                          onPress={() => removeHistory(entry.id)}
                          hitSlop={8}
                          accessibilityRole="button"
                          accessibilityLabel={`Remove ${video.title} from history`}
                        >
                          <Trash2 color={colors.textFaint} size={17} />
                        </Pressable>
                      }
                    />
                  );
                })}
              </>
            ) : (
              <EmptyState
                icon={HistoryIcon}
                title="No watch history"
                message="Videos you watch will appear here so you can pick up where you left off."
              />
            )}
          </>
        ) : null}

        {segment === 'downloads' ? (
          downloads.length ? (
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>On this device</Text>
              {downloads.map((entry) => {
                const video = getVideoById(entry.id);
                if (!video) return null;
                const stateLabel =
                  entry.state === 'done'
                    ? 'Available offline'
                    : entry.state === 'paused'
                      ? 'Paused'
                      : entry.state === 'queued'
                        ? 'Queued'
                        : `${entry.progress}%`;
                return (
                  <View
                    key={entry.id}
                    style={[styles.downloadRow, { borderBottomColor: colors.border }]}
                  >
                    <Pressable
                      style={styles.downloadMain}
                      onPress={() => openVideo(video.id)}
                      accessibilityRole="button"
                    >
                      <Text style={[styles.downloadTitle, { color: colors.text }]} numberOfLines={2}>
                        {video.title}
                      </Text>
                      <Text style={[styles.downloadMeta, { color: colors.textMuted }]}>
                        {entry.quality} · {formatBytes(entry.sizeMb * 1024 * 1024)} · {stateLabel}
                      </Text>
                      <View style={[styles.progressTrack, { backgroundColor: colors.border }]}>
                        <View
                          style={[
                            styles.progressFill,
                            {
                              backgroundColor:
                                entry.state === 'done' ? colors.success : colors.accent,
                              width: `${entry.progress}%`,
                            },
                          ]}
                        />
                      </View>
                    </Pressable>

                    <Pressable
                      onPress={() => toggleDownloadPause(entry.id)}
                      hitSlop={8}
                      accessibilityRole="button"
                      accessibilityLabel={entry.state === 'downloading' ? 'Pause download' : 'Resume download'}
                      style={styles.downloadAction}
                    >
                      {entry.state === 'downloading' ? (
                        <PauseIcon color={colors.text} size={18} />
                      ) : (
                        <Play color={colors.text} size={18} />
                      )}
                    </Pressable>

                    <Pressable
                      onPress={() => removeDownload(entry.id)}
                      hitSlop={8}
                      accessibilityRole="button"
                      accessibilityLabel={`Delete download of ${video.title}`}
                      style={styles.downloadAction}
                    >
                      <Trash2 color={colors.textFaint} size={18} />
                    </Pressable>
                  </View>
                );
              })}
            </View>
          ) : (
            <EmptyState
              icon={Download}
              title="No downloads"
              message="Download a video from the watch screen to keep it available without a connection."
            />
          )
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
  },
  segments: {
    paddingTop: 14,
    paddingBottom: 14,
  },
  content: {
    paddingHorizontal: 16,
    paddingBottom: 32,
  },
  channelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  channelText: {
    flex: 1,
    marginLeft: 12,
  },
  channelName: {
    fontSize: 15,
    fontWeight: '700',
  },
  channelMeta: {
    fontSize: 12.5,
    marginTop: 3,
  },
  subscribeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 34,
    paddingHorizontal: 12,
    borderRadius: 999,
    borderWidth: StyleSheet.hairlineWidth,
  },
  subscribeText: {
    fontSize: 12.5,
    fontWeight: '700',
    marginLeft: 5,
  },
  section: {
    marginTop: 22,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 6,
  },
  clearAll: {
    fontSize: 13,
    fontWeight: '700',
  },
  downloadRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  downloadMain: {
    flex: 1,
    marginRight: 10,
  },
  downloadTitle: {
    fontSize: 14.5,
    fontWeight: '600',
    lineHeight: 19,
  },
  downloadMeta: {
    fontSize: 12,
    marginTop: 4,
  },
  progressTrack: {
    height: 4,
    borderRadius: 2,
    marginTop: 10,
    overflow: 'hidden',
  },
  progressFill: {
    height: 4,
    borderRadius: 2,
  },
  downloadAction: {
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
});
