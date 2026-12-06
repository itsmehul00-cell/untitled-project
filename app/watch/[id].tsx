import React, { useCallback, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { NetworkStateType, useNetworkState } from 'expo-network';
import {
  Bell,
  Check,
  Download,
  Headphones,
  Share2,
  Trash2,
} from 'lucide-react-native';
import { getRelated, getVideoById, getChannelById } from '@/lib/data/catalog';
import { usePlayback } from '@/lib/player/PlaybackProvider';
import { useLibrary } from '@/lib/library/LibraryProvider';
import { useSettings } from '@/lib/settings/SettingsProvider';
import { useTheme } from '@/lib/theme/ThemeProvider';
import { formatRelativeTime, formatViews } from '@/lib/utils/format';
import { Avatar } from '@/components/ui/Avatar';
import { useStageMetrics } from '@/components/player/PlayerHost';
import { VideoRow } from '@/components/video/VideoRow';

export default function WatchScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { colors } = useTheme();
  const { isSaved, toggleSaved, isSubscribed, toggleSubscription, startDownload } = useLibrary();
  const { settings } = useSettings();
  const network = useNetworkState();
  const {
    current,
    play,
    setMinimized,
    qualityId,
    isAudioOnly,
    toggleAudioOnly,
    queue,
  } = usePlayback();

  const [note, setNote] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(false);
  const stage = useStageMetrics();

  const item = useMemo(() => getVideoById(String(id)) ?? null, [id]);
  const related = useMemo(() => (item ? getRelated(item) : []), [item]);

  // Only the focused watch screen drives the player. Screens deeper in the
  // stack stay mounted, so without this guard the previous video would keep
  // stealing playback.
  useFocusEffect(
    useCallback(() => {
      if (!item) return;
      if (current?.id !== item.id) {
        play(item, [item, ...related]);
        return;
      }
      // The video is already playing (e.g. the mini player was expanded):
      // just bring the full player back on screen.
      setMinimized(false);
      return () => setMinimized(true);
    }, [current?.id, item, play, related, setMinimized])
  );

  if (!item) {
    return (
      <View style={[styles.missing, { backgroundColor: colors.bg }]}>
        <Text style={[styles.missingTitle, { color: colors.text }]}>Video not found</Text>
        <Text style={[styles.missingBody, { color: colors.textMuted }]}>
          This item is no longer in the catalog.
        </Text>
        <Pressable
          onPress={() => router.back()}
          style={[styles.missingButton, { backgroundColor: colors.accent }]}
        >
          <Text style={{ color: colors.onAccent, fontWeight: '700' }}>Go back</Text>
        </Pressable>
      </View>
    );
  }

  const channel = getChannelById(item.channelId);
  const saved = isSaved(item.id);
  const subscribed = isSubscribed(item.channelId);
  const inQueue = queue.some((v) => v.id === item.id);

  return (
    <View style={[styles.root, { backgroundColor: colors.bg }]}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingTop: stage.top + stage.height }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.block}>
          <Text style={[styles.title, { color: colors.text }]}>{item.title}</Text>

          <View style={styles.metaRow}>
            <Text style={[styles.meta, { color: colors.textMuted }]}>
              {formatViews(item.views)}
            </Text>
            <Text style={[styles.metaDot, { color: colors.textFaint }]}>•</Text>
            <Text style={[styles.meta, { color: colors.textMuted }]}>
              {formatRelativeTime(item.publishedAt)}
            </Text>
            <Text style={[styles.metaDot, { color: colors.textFaint }]}>•</Text>
            <View style={[styles.categoryPill, { backgroundColor: colors.surface }]}>
              <Text style={[styles.categoryText, { color: colors.textMuted }]}>{item.category}</Text>
            </View>
          </View>

          <View style={styles.channelRow}>
            <Avatar
              uri={item.channelAvatar}
              name={item.channel}
              size={42}
              showVerified={item.channelVerified}
            />
            <View style={styles.channelText}>
              <Text style={[styles.channelName, { color: colors.text }]}>{item.channel}</Text>
              <Text style={[styles.channelMeta, { color: colors.textMuted }]}>
                {channel ? `${(channel.subscribers / 1000000).toFixed(1)}M subscribers` : 'Creator'}
              </Text>
            </View>
            <Pressable
              onPress={() => toggleSubscription(item.channelId)}
              style={[
                styles.subscribeButton,
                {
                  backgroundColor: subscribed ? colors.surface : colors.text,
                  borderColor: subscribed ? colors.border : colors.text,
                },
              ]}
            >
              {subscribed ? (
                <Bell color={colors.text} size={16} />
              ) : (
                <Text style={{ color: colors.bg, fontWeight: '700', fontSize: 13.5 }}>
                  Subscribe
                </Text>
              )}
            </Pressable>
          </View>

          <View style={styles.actionsRow}>
            <ActionButton
              icon={
                saved ? (
                  <Check color={colors.text} size={18} />
                ) : (
                  <Trash2 color={colors.text} size={18} />
                )
              }
              label={saved ? 'Saved' : 'Save'}
              onPress={() => toggleSaved(item.id)}
            />
            <ActionButton
              icon={<Download color={colors.text} size={18} />}
              label="Download"
              onPress={() => {
                if (settings.wifiOnlyDownloads && network.type === NetworkStateType.CELLULAR) {
                  setNote('Downloads are limited to Wi-Fi. Change this in Settings to continue.');
                  return;
                }
                startDownload(item, qualityId === 'auto' ? '720p' : qualityId, 42);
                setNote('Download started. Find it under Library ▸ Downloads.');
              }}
            />
            <ActionButton
              icon={<Headphones color={isAudioOnly ? colors.success : colors.text} size={18} />}
              label="Audio only"
              active={isAudioOnly}
              onPress={toggleAudioOnly}
            />
            <ActionButton
              icon={<Share2 color={colors.text} size={18} />}
              label="Share"
              onPress={() => undefined}
            />
          </View>

          {note ? (
            <View style={[styles.note, { backgroundColor: colors.accentSoft }]}>
              <Text style={[styles.noteText, { color: colors.text }]}>{note}</Text>
            </View>
          ) : null}

          <Pressable
            onPress={() => setExpanded((v) => !v)}
            style={[styles.description, { backgroundColor: colors.surface }]}
          >
            <Text
              style={[styles.descriptionText, { color: colors.text }]}
              numberOfLines={expanded ? undefined : 3}
            >
              {item.description}
            </Text>
            <Text style={[styles.descriptionToggle, { color: colors.textMuted }]}>
              {expanded ? 'Show less' : 'Show more'}
            </Text>
            {!item.audioSrc && item.kind === 'video' ? (
              <Text style={[styles.descriptionHint, { color: colors.textFaint }]}>
                Audio-only mode stops rendering video frames for this item — the audio keeps playing.
              </Text>
            ) : null}
          </Pressable>
        </View>

        <View style={styles.block}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Up next</Text>
          {related.map((video) => (
            <VideoRow
              key={video.id}
              item={video}
              onPress={() => router.push({ pathname: '/watch/[id]', params: { id: video.id } })}
            />
          ))}
        </View>

        {inQueue ? (
          <Text style={[styles.queueHint, { color: colors.textFaint }]}>
            This video is part of the current play queue.
          </Text>
        ) : null}
      </ScrollView>
    </View>
  );
}

function ActionButton({
  icon,
  label,
  onPress,
  active,
}: {
  icon: React.ReactNode;
  label: string;
  onPress: () => void;
  active?: boolean;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={[
        styles.actionButton,
        { backgroundColor: active ? colors.accentSoft : colors.surface },
      ]}
    >
      {icon}
      <Text style={[styles.actionLabel, { color: colors.text }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  content: {
    paddingBottom: 40,
  },
  block: {
    paddingHorizontal: 16,
    marginTop: 16,
  },
  title: {
    fontSize: 19,
    fontWeight: '800',
    lineHeight: 26,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  meta: {
    fontSize: 13,
  },
  metaDot: {
    fontSize: 13,
    marginHorizontal: 6,
  },
  categoryPill: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 999,
  },
  categoryText: {
    fontSize: 11.5,
    fontWeight: '600',
  },
  channelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 18,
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
    minWidth: 96,
    height: 38,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 14,
  },
  actionsRow: {
    flexDirection: 'row',
    marginTop: 18,
    gap: 10,
  },
  actionButton: {
    flex: 1,
    height: 64,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  actionLabel: {
    fontSize: 11.5,
    fontWeight: '600',
  },
  note: {
    marginTop: 16,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  noteText: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  description: {
    marginTop: 18,
    borderRadius: 14,
    padding: 14,
  },
  descriptionText: {
    fontSize: 13.5,
    lineHeight: 20,
  },
  descriptionToggle: {
    fontSize: 13,
    fontWeight: '700',
    marginTop: 8,
  },
  descriptionHint: {
    fontSize: 11.5,
    marginTop: 10,
    lineHeight: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 10,
  },
  queueHint: {
    fontSize: 12,
    textAlign: 'center',
    marginTop: 18,
  },
  missing: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  missingTitle: {
    fontSize: 18,
    fontWeight: '800',
  },
  missingBody: {
    fontSize: 14,
    marginTop: 8,
    textAlign: 'center',
  },
  missingButton: {
    marginTop: 20,
    paddingHorizontal: 22,
    height: 44,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
