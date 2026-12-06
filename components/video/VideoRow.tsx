import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { Headphones } from 'lucide-react-native';
import { VideoItem } from '@/lib/data/catalog';
import { useTheme } from '@/lib/theme/ThemeProvider';
import { formatDuration, formatRelativeTime, formatViews } from '@/lib/utils/format';
import { DurationBadge } from './VideoCard';

type VideoRowProps = {
  item: VideoItem;
  onPress: () => void;
  subtitle?: string;
  trailing?: React.ReactNode;
};

export function VideoRow({ item, onPress, subtitle, trailing }: VideoRowProps) {
  const { colors } = useTheme();

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${item.title} by ${item.channel}`}
      style={({ pressed }) => [styles.row, { opacity: pressed ? 0.8 : 1 }]}
    >
      <View style={styles.thumbWrap}>
        <Image
          source={{ uri: item.thumbnail }}
          style={styles.thumb}
          contentFit="cover"
          cachePolicy="memory-disk"
          transition={180}
          recyclingKey={`row-${item.id}`}
        />
        <DurationBadge seconds={item.duration} />
        {item.kind === 'audio' ? (
          <View style={[styles.audioBadge, { backgroundColor: colors.overlay }]}>
            <Headphones color="#fff" size={12} strokeWidth={2.2} />
          </View>
        ) : null}
      </View>

      <View style={styles.body}>
        <Text style={[styles.title, { color: colors.text }]} numberOfLines={2}>
          {item.title}
        </Text>
        <Text style={[styles.meta, { color: colors.textMuted }]} numberOfLines={1}>
          {subtitle ?? `${item.channel} · ${formatViews(item.views)} · ${formatRelativeTime(item.publishedAt)}`}
        </Text>
      </View>

      {trailing}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  thumbWrap: {
    width: 116,
    height: 66,
    borderRadius: 10,
    overflow: 'hidden',
    backgroundColor: '#20242B',
  },
  thumb: {
    width: '100%',
    height: '100%',
  },
  audioBadge: {
    position: 'absolute',
    left: 5,
    top: 5,
    paddingHorizontal: 5,
    paddingVertical: 3,
    borderRadius: 5,
  },
  body: {
    flex: 1,
    marginLeft: 12,
    marginRight: 8,
  },
  title: {
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 19,
  },
  meta: {
    fontSize: 12,
    marginTop: 4,
  },
});
