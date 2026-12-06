import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { Headphones, Play } from 'lucide-react-native';
import { VideoItem } from '@/lib/data/catalog';
import { useTheme } from '@/lib/theme/ThemeProvider';
import { formatDuration, formatRelativeTime, formatViews } from '@/lib/utils/format';
import { Avatar } from '@/components/ui/Avatar';

export function DurationBadge({ seconds }: { seconds: number }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.duration, { backgroundColor: colors.overlay }]}>
      <Text style={styles.durationText}>{formatDuration(seconds)}</Text>
    </View>
  );
}

type VideoCardProps = {
  item: VideoItem;
  onPress: () => void;
};

export function VideoCard({ item, onPress }: VideoCardProps) {
  const { colors } = useTheme();

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${item.title} by ${item.channel}`}
      style={({ pressed }) => [styles.card, { opacity: pressed ? 0.85 : 1 }]}
    >
      <View style={styles.thumbWrap}>
        <Image
          source={{ uri: item.thumbnail }}
          style={styles.thumb}
          contentFit="cover"
          cachePolicy="memory-disk"
          transition={180}
          recyclingKey={item.id}
        />
        <DurationBadge seconds={item.duration} />
        {item.kind === 'audio' ? (
          <View style={[styles.audioBadge, { backgroundColor: colors.overlay }]}>
            <Headphones color="#fff" size={13} strokeWidth={2.2} />
            <Text style={styles.audioText}>Audio</Text>
          </View>
        ) : null}
        {item.audioSrc ? (
          <View style={[styles.audioBadge, styles.audioBadgeLeft, { backgroundColor: colors.overlay }]}>
            <Headphones color="#fff" size={13} strokeWidth={2.2} />
          </View>
        ) : null}
      </View>

      <View style={styles.body}>
        <Avatar uri={item.channelAvatar} name={item.channel} size={36} showVerified={item.channelVerified} />
        <View style={styles.text}>
          <Text style={[styles.title, { color: colors.text }]} numberOfLines={2}>
            {item.title}
          </Text>
          <Text style={[styles.meta, { color: colors.textMuted }]} numberOfLines={1}>
            {item.channel}
          </Text>
          <Text style={[styles.meta, { color: colors.textMuted }]} numberOfLines={1}>
            {formatViews(item.views)} · {formatRelativeTime(item.publishedAt)}
          </Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: 24,
  },
  thumbWrap: {
    width: '100%',
    aspectRatio: 16 / 9,
    borderRadius: 14,
    overflow: 'hidden',
    backgroundColor: '#20242B',
  },
  thumb: {
    width: '100%',
    height: '100%',
  },
  duration: {
    position: 'absolute',
    right: 6,
    bottom: 6,
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 6,
  },
  durationText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  audioBadge: {
    position: 'absolute',
    right: 6,
    top: 6,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
    paddingVertical: 4,
    borderRadius: 6,
  },
  audioBadgeLeft: {
    right: undefined,
    left: 6,
    paddingHorizontal: 5,
  },
  audioText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '700',
    marginLeft: 4,
  },
  body: {
    flexDirection: 'row',
    marginTop: 12,
  },
  text: {
    flex: 1,
    marginLeft: 12,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    lineHeight: 20,
  },
  meta: {
    fontSize: 12.5,
    marginTop: 3,
  },
});
