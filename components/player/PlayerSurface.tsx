import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Image } from 'expo-image';
import Slider from '@react-native-community/slider';
import {
  AlertTriangle,
  ChevronDown,
  Gauge,
  Headphones,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Settings2,
} from 'lucide-react-native';
import { VideoItem } from '@/lib/data/catalog';
import { usePlayback } from '@/lib/player/PlaybackProvider';
import { useTheme } from '@/lib/theme/ThemeProvider';
import { formatDuration } from '@/lib/utils/format';

const AUTO_HIDE_MS = 3200;

/**
 * The control overlay that is drawn on top of the video surface.
 *
 * The `<video>` element itself is rendered by `PlayerHost`, which lives outside
 * of the router so the media session survives route changes (this is what
 * keeps the mini player working after the watch screen is popped).
 */
export function PlayerSurface({
  item,
  onMinimize,
  onOpenSpeed,
  onOpenQuality,
}: {
  item: VideoItem;
  onMinimize: () => void;
  onOpenSpeed: () => void;
  onOpenQuality: () => void;
}) {
  const { colors } = useTheme();
  const {
    isPlaying,
    position,
    duration,
    status,
    error,
    isAudioOnly,
    togglePlay,
    skip,
    seekTo,
    rate,
    qualityId,
  } = usePlayback();

  const [controlsVisible, setControlsVisible] = useState(true);
  const [scrub, setScrub] = useState<number | null>(null);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const total = duration > 0 ? duration : item.duration;
  const showVideo = item.kind === 'video' && !isAudioOnly;

  const revealControls = useCallback(() => {
    setControlsVisible(true);
    if (hideTimer.current) clearTimeout(hideTimer.current);
    if (isPlaying) {
      hideTimer.current = setTimeout(() => setControlsVisible(false), AUTO_HIDE_MS);
    }
  }, [isPlaying]);

  useEffect(() => {
    revealControls();
    return () => {
      if (hideTimer.current) clearTimeout(hideTimer.current);
    };
  }, [revealControls]);

  const handlePlayToggle = () => {
    togglePlay();
    revealControls();
  };

  return (
    <Pressable style={styles.root} onPress={revealControls} accessibilityRole="none">
      {!showVideo ? (
        <View style={[StyleSheet.absoluteFill, styles.artwork]}>
          <Image
            source={{ uri: item.thumbnail }}
            style={StyleSheet.absoluteFill}
            contentFit="cover"
            cachePolicy="memory-disk"
            transition={200}
          />
          <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.overlay }]} />
          <View style={styles.audioCenter}>
            <View style={[styles.audioIconWrap, { backgroundColor: colors.accent }]}>
              <Headphones color={colors.onAccent} size={26} strokeWidth={2} />
            </View>
            <Text style={styles.audioTitle} numberOfLines={2}>
              {item.title}
            </Text>
            <Text style={styles.audioSub}>
              {isAudioOnly ? 'Audio-only mode · video frames are not rendered' : 'Audio only'}
            </Text>
          </View>
        </View>
      ) : null}

      {status === 'loading' ? (
        <View style={[StyleSheet.absoluteFill, styles.center]}>
          <ActivityIndicator color="#fff" />
        </View>
      ) : null}

      {status === 'error' ? (
        <View style={[StyleSheet.absoluteFill, styles.center, styles.errorWrap]}>
          <AlertTriangle color={colors.warning} size={28} />
          <Text style={styles.errorText}>{error ?? 'This stream could not be played'}</Text>
        </View>
      ) : null}

      {controlsVisible ? (
        <>
          <View style={styles.topBar}>
            <Pressable
              onPress={onMinimize}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel="Minimise player"
              style={styles.iconButton}
            >
              <ChevronDown color="#fff" size={22} />
            </Pressable>
            <Text style={styles.topTitle} numberOfLines={1}>
              {item.title}
            </Text>
            {isAudioOnly ? (
              <View style={styles.audioOnlyPill}>
                <Headphones color="#fff" size={12} strokeWidth={2.4} />
                <Text style={styles.audioOnlyText}>Audio only</Text>
              </View>
            ) : null}
          </View>

          <View style={styles.centerControls} pointerEvents="box-none">
            <Pressable
              onPress={() => {
                skip(-10);
                revealControls();
              }}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel="Rewind 10 seconds"
              style={styles.skipButton}
            >
              <RotateCcw color="#fff" size={26} />
              <Text style={styles.skipLabel}>10</Text>
            </Pressable>

            <Pressable
              onPress={handlePlayToggle}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel={isPlaying ? 'Pause' : 'Play'}
              style={styles.playButton}
            >
              {isPlaying ? (
                <Pause color="#0A0B0D" size={30} fill="#0A0B0D" />
              ) : (
                <Play color="#0A0B0D" size={30} fill="#0A0B0D" />
              )}
            </Pressable>

            <Pressable
              onPress={() => {
                skip(10);
                revealControls();
              }}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel="Forward 10 seconds"
              style={styles.skipButton}
            >
              <RotateCw color="#fff" size={26} />
              <Text style={styles.skipLabel}>10</Text>
            </Pressable>
          </View>

          <View style={styles.bottomBar}>
            <View style={styles.timeRow}>
              <Text style={styles.time}>{formatDuration(scrub ?? position)}</Text>
              <Text style={styles.time}>{formatDuration(total)}</Text>
            </View>

            <Slider
              style={styles.slider}
              minimumValue={0}
              maximumValue={Math.max(total, 1)}
              value={scrub ?? position}
              onValueChange={(v) => setScrub(v)}
              onSlidingStart={() => setScrub(position)}
              onSlidingComplete={(v) => {
                seekTo(v);
                setScrub(null);
                revealControls();
              }}
              minimumTrackTintColor={colors.accent}
              maximumTrackTintColor="rgba(255,255,255,0.35)"
              thumbTintColor={colors.accent}
            />

            <View style={styles.actionRow}>
              <Pressable
                onPress={onOpenSpeed}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel="Playback speed"
                style={styles.actionPill}
              >
                <Gauge color="#fff" size={15} />
                <Text style={styles.actionText}>{rate}×</Text>
              </Pressable>

              <Pressable
                onPress={onOpenQuality}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel="Video quality"
                style={styles.actionPill}
              >
                <Settings2 color="#fff" size={15} />
                <Text style={styles.actionText}>{qualityId === 'auto' ? 'Auto' : qualityId}</Text>
              </Pressable>
            </View>
          </View>
        </>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'transparent',
  },
  artwork: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  audioCenter: {
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  audioIconWrap: {
    width: 54,
    height: 54,
    borderRadius: 27,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  audioTitle: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '700',
    textAlign: 'center',
  },
  audioSub: {
    color: 'rgba(255,255,255,0.75)',
    fontSize: 12,
    marginTop: 6,
    textAlign: 'center',
  },
  center: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorWrap: {
    backgroundColor: 'rgba(0,0,0,0.72)',
    paddingHorizontal: 24,
  },
  errorText: {
    color: '#fff',
    fontSize: 13,
    marginTop: 10,
    textAlign: 'center',
  },
  topBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 10,
    backgroundColor: 'rgba(0,0,0,0.28)',
  },
  iconButton: {
    padding: 4,
    marginRight: 6,
  },
  topTitle: {
    flex: 1,
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
  },
  audioOnlyPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(18,183,106,0.9)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    marginLeft: 8,
  },
  audioOnlyText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '700',
    marginLeft: 4,
  },
  centerControls: {
    ...StyleSheet.absoluteFillObject,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  skipButton: {
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 22,
  },
  skipLabel: {
    position: 'absolute',
    color: '#fff',
    fontSize: 9,
    fontWeight: '800',
    marginTop: 1,
  },
  playButton: {
    width: 62,
    height: 62,
    borderRadius: 31,
    backgroundColor: 'rgba(255,255,255,0.92)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bottomBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 12,
    paddingBottom: 8,
    backgroundColor: 'rgba(0,0,0,0.32)',
  },
  timeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  time: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  slider: {
    width: '100%',
    height: 26,
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 2,
  },
  actionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.45)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  actionText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '700',
    marginLeft: 5,
  },
});
