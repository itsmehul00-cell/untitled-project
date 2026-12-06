import React, { useCallback, useMemo, useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { VideoView } from 'expo-video';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PLAYBACK_RATES, usePlayback } from '@/lib/player/PlaybackProvider';
import { OptionSheet } from './OptionSheet';
import { PlayerSurface } from './PlayerSurface';

/**
 * The single `<video>` element of the whole application.
 *
 * It lives outside of the router so the media session survives route changes:
 * popping the watch screen only hides the surface, it never unmounts the
 * element. That is what keeps the mini player in control of a live stream.
 *
 * The element is never hidden with `display: none` — browsers tear the media
 * pipeline down in that case. We fade it out and disable pointer events
 * instead, so the audio keeps flowing while the player is minimised.
 *
 * The `<VideoView>` element is memoised on purpose. Re-rendering it would make
 * React re-apply the `src` attribute on the underlying `<video>` element,
 * which restarts the stream from the beginning on the web.
 */
export function PlayerHost() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const {
    player,
    current,
    minimized,
    isAudioOnly,
    setMinimized,
    setRate,
    rate,
    setQuality,
    qualityId,
  } = usePlayback();

  const [speedOpen, setSpeedOpen] = useState(false);
  const [qualityOpen, setQualityOpen] = useState(false);

  const stageHeight = useMemo(() => Math.round((width * 9) / 16), [width]);
  const expanded = !!current && !minimized;

  const video = useMemo(
    () => (
      <VideoView
        player={player}
        style={StyleSheet.absoluteFill}
        contentFit="contain"
        nativeControls={false}
        allowsFullscreen={false}
        allowsPictureInPicture={false}
      />
    ),
    [player]
  );

  const minimize = useCallback(() => {
    setMinimized(true);
    if (router.canGoBack()) router.back();
  }, [router, setMinimized]);

  const panGesture = useMemo(
    () =>
      Gesture.Pan()
        .activeOffsetY([18, 18])
        .failOffsetX([-40, 40])
        .onEnd((event) => {
          if (event.translationY > 90) minimize();
        }),
    [minimize]
  );

  const qualities = current?.qualities ?? [];

  if (typeof window !== 'undefined') {
    (window as any).__luma = { minimized, hasCurrent: !!current, expanded };
  }

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      <View
        style={[
          styles.stage,
          { height: stageHeight, top: insets.top },
          expanded ? styles.stageVisible : styles.stageHidden,
        ]}
        pointerEvents={expanded ? 'auto' : 'none'}
      >
        {/* The video frames are faded out in audio-only mode. The element
            stays mounted, otherwise the browser would stop the audio. */}
        <View style={[StyleSheet.absoluteFill, isAudioOnly ? styles.mediaHidden : null]}>
          {video}
        </View>

        {expanded && current ? (
          <GestureDetector gesture={panGesture}>
            <View style={StyleSheet.absoluteFill}>
              <PlayerSurface
                item={current}
                onMinimize={minimize}
                onOpenSpeed={() => setSpeedOpen(true)}
                onOpenQuality={() => setQualityOpen(true)}
              />
            </View>
          </GestureDetector>
        ) : null}
      </View>

      {current ? (
        <>
          <OptionSheet
            visible={speedOpen}
            title="Playback speed"
            options={PLAYBACK_RATES.map((value) => ({
              id: value.toString(),
              label: `${value}×`,
              note: value === 1 ? 'Normal speed' : undefined,
            }))}
            selectedId={rate.toString()}
            onSelect={(value) => setRate(Number(value))}
            onClose={() => setSpeedOpen(false)}
          />

          <OptionSheet
            visible={qualityOpen}
            title="Video quality"
            options={qualities.map((q) => ({
              id: q.id,
              label: q.label,
              note: q.note,
            }))}
            selectedId={qualityId}
            onSelect={(value) => setQuality(value)}
            onClose={() => setQualityOpen(false)}
          />
        </>
      ) : null}
    </View>
  );
}

/**
 * Geometry of the video stage, so screens can reserve the space that the
 * persistent player occupies.
 */
export function useStageMetrics() {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  return useMemo(
    () => ({
      top: insets.top,
      height: Math.round((width * 9) / 16),
    }),
    [insets.top, width]
  );
}

const styles = StyleSheet.create({
  stage: {
    position: 'absolute',
    left: 0,
    right: 0,
    backgroundColor: '#000',
  },
  stageVisible: {
    opacity: 1,
  },
  stageHidden: {
    opacity: 0,
  },
  mediaHidden: {
    opacity: 0,
  },
});
