import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { ChevronUp, Pause, Play, SkipForward, X } from 'lucide-react-native';
import { usePlayback } from '@/lib/player/PlaybackProvider';
import { useTheme } from '@/lib/theme/ThemeProvider';
import { formatDuration } from '@/lib/utils/format';

export function MiniPlayer() {
  const { colors } = useTheme();
  const router = useRouter();
  const { current, isPlaying, position, duration, togglePlay, next, close, isAudioOnly } =
    usePlayback();

  if (!current) return null;

  const progress = duration > 0 ? Math.min(1, position / duration) : 0;

  const openWatch = () => {
    router.push({ pathname: '/watch/[id]', params: { id: current.id } });
  };

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: colors.elevated, borderBottomColor: colors.border },
      ]}
    >
      <View style={[styles.progressTrack, { backgroundColor: colors.border }]}>
        <View
          style={[styles.progressFill, { backgroundColor: colors.accent, width: `${progress * 100}%` }]}
        />
      </View>

      <Pressable
        onPress={openWatch}
        accessibilityRole="button"
        accessibilityLabel={`Open ${current.title}`}
        style={styles.main}
      >
        <View>
          <Image
            source={{ uri: current.thumbnail }}
            style={styles.thumb}
            contentFit="cover"
            cachePolicy="memory-disk"
            transition={150}
          />
          {isAudioOnly ? (
            <View style={[styles.audioDot, { backgroundColor: colors.success }]} />
          ) : null}
        </View>

        <View style={styles.textWrap}>
          <Text style={[styles.title, { color: colors.text }]} numberOfLines={1}>
            {current.title}
          </Text>
          <Text style={[styles.meta, { color: colors.textMuted }]} numberOfLines={1}>
            {current.channel} · {formatDuration(position)} / {formatDuration(duration)}
          </Text>
        </View>
      </Pressable>

      <View style={styles.controls}>
        <Pressable
          onPress={togglePlay}
          accessibilityRole="button"
          accessibilityLabel={isPlaying ? 'Pause' : 'Play'}
          hitSlop={8}
          style={styles.controlButton}
        >
          {isPlaying ? (
            <Pause color={colors.text} size={22} fill={colors.text} />
          ) : (
            <Play color={colors.text} size={22} fill={colors.text} />
          )}
        </Pressable>

        <Pressable
          onPress={next}
          accessibilityRole="button"
          accessibilityLabel="Next video"
          hitSlop={8}
          style={styles.controlButton}
        >
          <SkipForward color={colors.text} size={20} />
        </Pressable>

        <Pressable
          onPress={close}
          accessibilityRole="button"
          accessibilityLabel="Close player"
          hitSlop={8}
          style={styles.controlButton}
        >
          <X color={colors.textMuted} size={20} />
        </Pressable>

        <Pressable
          onPress={openWatch}
          accessibilityRole="button"
          accessibilityLabel="Expand player"
          hitSlop={8}
          style={styles.controlButton}
        >
          <ChevronUp color={colors.textMuted} size={20} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  progressTrack: {
    height: 2,
    width: '100%',
  },
  progressFill: {
    height: 2,
  },
  main: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  thumb: {
    width: 48,
    height: 48,
    borderRadius: 8,
    backgroundColor: '#20242B',
  },
  audioDot: {
    position: 'absolute',
    right: -3,
    bottom: -3,
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#141619',
  },
  textWrap: {
    flex: 1,
    marginLeft: 12,
    marginRight: 8,
  },
  title: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  meta: {
    fontSize: 11.5,
    marginTop: 3,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  controlButton: {
    paddingHorizontal: 9,
    paddingVertical: 8,
  },
});
