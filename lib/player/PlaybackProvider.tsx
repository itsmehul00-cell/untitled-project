import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AppState, AppStateStatus, Platform } from 'react-native';
import { useEventListener } from 'expo';
import { VideoPlayer, VideoSource, useVideoPlayer } from 'expo-video';
import { NetworkStateType, useNetworkState } from 'expo-network';
import { VideoItem, defaultQuality, qualityById } from '../data/catalog';
import { useSettings } from '../settings/SettingsProvider';
import { useLibrary } from '../library/LibraryProvider';

export type PlayerStatus = 'idle' | 'loading' | 'ready' | 'error';

export const PLAYBACK_RATES = [0.75, 1, 1.25, 1.5, 2] as const;

const IDLE_TIMEOUT_MS = 20 * 60 * 1000;

type PlaybackContextValue = {
  player: VideoPlayer;
  current: VideoItem | null;
  queue: VideoItem[];
  queueIndex: number;
  status: PlayerStatus;
  isPlaying: boolean;
  position: number;
  duration: number;
  buffered: number;
  error: string | null;
  isAudioOnly: boolean;
  audioOnlyAvailable: boolean;
  rate: number;
  qualityId: string;
  minimized: boolean;
  play: (item: VideoItem, list?: VideoItem[]) => void;
  togglePlay: () => void;
  resumePlayback: () => void;
  seekTo: (seconds: number) => void;
  skip: (delta: number) => void;
  next: () => void;
  previous: () => void;
  setRate: (rate: number) => void;
  setQuality: (qualityId: string) => void;
  toggleAudioOnly: () => void;
  setMinimized: (minimized: boolean) => void;
  close: () => void;
};

const PlaybackContext = createContext<PlaybackContextValue | null>(null);

function resolveStartQuality(item: VideoItem, dataSaverActive: boolean) {
  if (!dataSaverActive || item.qualities.length <= 1) return defaultQuality(item);
  // The quality list is ordered from the highest bitrate down to the lowest.
  return item.qualities[item.qualities.length - 1];
}

export function PlaybackProvider({ children }: { children: React.ReactNode }) {
  const { settings } = useSettings();
  const { recordWatch } = useLibrary();
  const network = useNetworkState();
  const isCellular = network.type === NetworkStateType.CELLULAR;

  const player = useVideoPlayer(null, (p) => {
    // Keep playing when the app is backgrounded or the screen is locked.
    p.staysActiveInBackground = true;
    // Register the media session so the lock screen / notification shade shows
    // a persistent card with transport controls.
    p.showNowPlayingNotification = true;
    p.timeUpdateEventInterval = 0.5;
    // We manage the "keep screen on" behaviour ourselves to save battery.
    p.keepScreenOnWhilePlaying = false;
    p.bufferOptions = {
      minBufferForPlayback: 2,
      preferredForwardBufferDuration: 10,
      maxBufferBytes: 12 * 1024 * 1024,
    };
  });

  const [current, setCurrent] = useState<VideoItem | null>(null);
  const [queue, setQueue] = useState<VideoItem[]>([]);
  const [queueIndex, setQueueIndex] = useState(-1);
  const [status, setStatus] = useState<PlayerStatus>('idle');
  const [isPlaying, setIsPlaying] = useState(false);
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(0);
  const [buffered, setBuffered] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [isAudioOnly, setIsAudioOnly] = useState(false);
  const [rate, setRateState] = useState(1);
  const [qualityId, setQualityId] = useState('auto');
  const [minimized, setMinimized] = useState(true);

  const currentRef = useRef<VideoItem | null>(null);
  const queueRef = useRef<VideoItem[]>([]);
  const isAudioOnlyRef = useRef(false);
  const currentUrlRef = useRef<string | null>(null);
  const pendingSeekRef = useRef<number | null>(null);
  const pendingPlayRef = useRef(false);
  const desiredPlayingRef = useRef(false);
  const autoSwitchedRef = useRef(false);
  const idleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastHistoryWriteRef = useRef(0);
  const hasUserActivatedRef = useRef(Platform.OS !== 'web');

  currentRef.current = current;
  queueRef.current = queue;
  isAudioOnlyRef.current = isAudioOnly;

  // Browsers only allow programmatic playback after the user has interacted
  // with the document. On the web we therefore wait for the first gesture.
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    const activate = () => {
      hasUserActivatedRef.current = true;
      if (desiredPlayingRef.current) player.play();
    };
    const events = ['pointerdown', 'touchstart', 'keydown'] as const;
    events.forEach((name) =>
      document.addEventListener(name, activate, { once: true, passive: true })
    );
    return () => {
      events.forEach((name) => document.removeEventListener(name, activate));
    };
  }, [player]);

  const canAutoPlay = useCallback(
    () => Platform.OS !== 'web' || hasUserActivatedRef.current,
    []
  );

  const clearIdleTimer = useCallback(() => {
    if (idleTimerRef.current) {
      clearTimeout(idleTimerRef.current);
      idleTimerRef.current = null;
    }
  }, []);

  const scheduleIdleTimer = useCallback(() => {
    clearIdleTimer();
    idleTimerRef.current = setTimeout(() => {
      // Nothing has been playing for a long time: release the session so the
      // foreground service and the decoder do not idle in the background.
      player.pause();
      player.showNowPlayingNotification = false;
      currentUrlRef.current = null;
      setCurrent(null);
      setQueue([]);
      setQueueIndex(-1);
      setStatus('idle');
      setIsPlaying(false);
      setPosition(0);
      setDuration(0);
      setIsAudioOnly(false);
    }, IDLE_TIMEOUT_MS);
  }, [clearIdleTimer, player]);

  const load = useCallback(
    async (
      item: VideoItem,
      options: { qualityId: string; audioOnly: boolean; position: number; autoplay: boolean }
    ) => {
      const q = qualityById(item, options.qualityId);
      const url = options.audioOnly && item.audioSrc ? item.audioSrc : q.url;

      if (url === currentUrlRef.current) {
        // Same rendition: just move the playhead and resume.
        pendingSeekRef.current = options.position > 0 ? options.position : null;
        pendingPlayRef.current = options.autoplay;
        desiredPlayingRef.current = options.autoplay;
        if (options.position > 0) player.currentTime = options.position;
        if (options.autoplay) player.play();
        return;
      }

      const source: VideoSource = {
        uri: url,
        metadata: {
          title: item.title,
          artist: item.channel,
          artwork: item.thumbnail,
        },
      };

      pendingSeekRef.current = options.position > 0 ? options.position : null;
      pendingPlayRef.current = options.autoplay;
      desiredPlayingRef.current = options.autoplay;
      currentUrlRef.current = url;
      setStatus('loading');
      setError(null);

      try {
        await player.replaceAsync(source);
        player.playbackRate = rate;
        player.showNowPlayingNotification = true;
      } catch (e) {
        currentUrlRef.current = null;
        setStatus('error');
        setError(e instanceof Error ? e.message : 'Unable to open this stream');
      }
    },
    [player, rate]
  );

  const play = useCallback(
    (item: VideoItem, list?: VideoItem[]) => {
      const nextQueue = list && list.length ? list : [item];
      const index = Math.max(
        0,
        nextQueue.findIndex((v) => v.id === item.id)
      );
      const startAudioOnly = settings.defaultAudioOnly && !!item.audioSrc;
      const startQuality = resolveStartQuality(item, settings.dataSaver && isCellular);

      setQueue(nextQueue);
      setQueueIndex(index);
      setCurrent(item);
      setQualityId(startQuality.id);
      setIsAudioOnly(startAudioOnly);
      setMinimized(false);
      setPosition(0);
      setDuration(item.duration);
      recordWatch(item.id, 0);

      void load(item, {
        qualityId: startQuality.id,
        audioOnly: startAudioOnly,
        position: 0,
        autoplay: true,
      });
    },
    [isCellular, load, recordWatch, settings.dataSaver, settings.defaultAudioOnly]
  );

  const togglePlay = useCallback(() => {
    if (!current) return;
    if (desiredPlayingRef.current) {
      desiredPlayingRef.current = false;
      player.pause();
      scheduleIdleTimer();
    } else {
      desiredPlayingRef.current = true;
      player.play();
      clearIdleTimer();
    }
  }, [clearIdleTimer, current, player, scheduleIdleTimer]);

  const resumePlayback = useCallback(() => {
    if (desiredPlayingRef.current && canAutoPlay()) player.play();
  }, [canAutoPlay, player]);

  const seekTo = useCallback(
    (seconds: number) => {
      const target = Math.max(0, seconds);
      player.currentTime = target;
      setPosition(target);
    },
    [player]
  );

  const skip = useCallback(
    (delta: number) => {
      seekTo(player.currentTime + delta);
    },
    [player, seekTo]
  );

  const next = useCallback(() => {
    const list = queueRef.current;
    if (!list.length) return;
    const currentIdx = Math.max(0, list.findIndex((v) => v.id === currentRef.current?.id));
    const nextIdx = (currentIdx + 1) % list.length;
    const nextItem = list[nextIdx];
    setQueueIndex(nextIdx);
    setCurrent(nextItem);
    setQualityId(defaultQuality(nextItem).id);
    void load(nextItem, {
      qualityId: defaultQuality(nextItem).id,
      audioOnly: isAudioOnlyRef.current && !!nextItem.audioSrc,
      position: 0,
      autoplay: settings.autoplayNext,
    });
  }, [load, settings.autoplayNext]);

  const previous = useCallback(() => {
    const list = queueRef.current;
    if (!list.length) return;
    const currentIdx = Math.max(0, list.findIndex((v) => v.id === currentRef.current?.id));
    // Restart the current item first, like every familiar player does.
    if (player.currentTime > 3) {
      player.currentTime = 0;
      setPosition(0);
      return;
    }
    const prevIdx = (currentIdx - 1 + list.length) % list.length;
    const prevItem = list[prevIdx];
    setQueueIndex(prevIdx);
    setCurrent(prevItem);
    setQualityId(defaultQuality(prevItem).id);
    void load(prevItem, {
      qualityId: defaultQuality(prevItem).id,
      audioOnly: isAudioOnlyRef.current && !!prevItem.audioSrc,
      position: 0,
      autoplay: true,
    });
  }, [load, player]);

  const setRate = useCallback(
    (next: number) => {
      setRateState(next);
      player.playbackRate = next;
    },
    [player]
  );

  const setQuality = useCallback(
    (nextQualityId: string) => {
      const item = currentRef.current;
      if (!item) return;
      setQualityId(nextQualityId);
      const pos = player.currentTime;
      const wasPlaying = desiredPlayingRef.current;
      void load(item, {
        qualityId: nextQualityId,
        audioOnly: isAudioOnlyRef.current,
        position: pos,
        autoplay: wasPlaying,
      });
    },
    [load, player]
  );

  const toggleAudioOnly = useCallback(() => {
    const item = currentRef.current;
    if (!item) return;
    const next = !isAudioOnlyRef.current;
    setIsAudioOnly(next);

    if (!item.audioSrc) {
      // No dedicated audio rendition: we simply stop rendering frames while
      // the audio pipeline keeps running.
      return;
    }

    const pos = player.currentTime;
    const wasPlaying = player.playing;
    void load(item, {
      qualityId: qualityId,
      audioOnly: next,
      position: pos,
      autoplay: wasPlaying,
    });
  }, [load, player, qualityId]);

  const close = useCallback(() => {
    player.pause();
    player.showNowPlayingNotification = false;
    currentUrlRef.current = null;
    setCurrent(null);
    setQueue([]);
    setQueueIndex(-1);
    setStatus('idle');
    setIsPlaying(false);
    setPosition(0);
    setDuration(0);
    setIsAudioOnly(false);
    setMinimized(true);
    clearIdleTimer();
    void player.replaceAsync(null).catch(() => undefined);
  }, [clearIdleTimer, player]);

  useEventListener(player, 'statusChange', ({ status: next, error }) => {
    if (next === 'readyToPlay') {
      setStatus('ready');
      const pending = pendingSeekRef.current;
      if (pending != null) {
        pendingSeekRef.current = null;
        player.currentTime = pending;
        setTimeout(() => {
          if (Math.abs(player.currentTime - pending) > 1.5) player.currentTime = pending;
        }, 400);
      }
      if (pendingPlayRef.current) {
        if (!canAutoPlay()) return;
        pendingPlayRef.current = false;
        player.play();
        clearIdleTimer();
      } else if (desiredPlayingRef.current && canAutoPlay()) {
        // The surface may have been mounted after the source was replaced
        // (this happens on web), so make sure playback resumes.
        player.play();
      }
    } else if (next === 'error') {
      setStatus('error');
      setError(error?.message ?? 'This stream could not be played');
    } else if (next === 'loading') {
      setStatus('loading');
    } else {
      setStatus('idle');
    }
  });

  useEventListener(player, 'playingChange', ({ isPlaying: playing }) => {
    setIsPlaying(playing);
    if (playing) clearIdleTimer();
  });

  useEventListener(player, 'timeUpdate', ({ currentTime, bufferedPosition }) => {
    setPosition(currentTime);
    setBuffered(bufferedPosition);
    if (Number.isFinite(player.duration) && player.duration > 0) setDuration(player.duration);

    // Persist the watch position at a low frequency so the history list stays
    // accurate without writing to storage on every tick.
    const now = Date.now();
    if (currentRef.current && now - lastHistoryWriteRef.current > 15000) {
      lastHistoryWriteRef.current = now;
      recordWatch(currentRef.current.id, currentTime);
    }
  });

  useEventListener(player, 'playToEnd', () => {
    if (settings.autoplayNext) next();
  });

  // App state: keep the audio pipeline alive in the background and, when the
  // user asked for it, drop to the audio-only rendition while the app is not
  // in the foreground so the decoder and the screen stay idle.
  useEffect(() => {
    const handle = (next: AppStateStatus) => {
      const item = currentRef.current;
      if (next === 'background') {
        if (
          settings.autoAudioOnlyInBackground &&
          item &&
          item.audioSrc &&
          !isAudioOnlyRef.current
        ) {
          autoSwitchedRef.current = true;
          isAudioOnlyRef.current = true;
          setIsAudioOnly(true);
          const pos = player.currentTime;
          void load(item, {
            qualityId,
            audioOnly: true,
            position: pos,
            autoplay: desiredPlayingRef.current,
          });
        }
      } else if (next === 'active' && autoSwitchedRef.current) {
        autoSwitchedRef.current = false;
        const restored = currentRef.current;
        if (restored) {
          isAudioOnlyRef.current = false;
          setIsAudioOnly(false);
          const pos = player.currentTime;
          void load(restored, {
            qualityId,
            audioOnly: false,
            position: pos,
            autoplay: desiredPlayingRef.current,
          });
        }
      }
    };
    const subscription = AppState.addEventListener('change', handle);
    return () => subscription.remove();
  }, [load, player, qualityId, settings.autoAudioOnlyInBackground]);

  useEffect(() => {
    return () => {
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    };
  }, []);

  const value = useMemo<PlaybackContextValue>(
    () => ({
      player,
      current,
      queue,
      queueIndex,
      status,
      isPlaying,
      position,
      duration,
      buffered,
      error,
      isAudioOnly,
      audioOnlyAvailable: !!current?.audioSrc || current?.kind === 'audio',
      rate,
      qualityId,
      minimized,
      play,
      togglePlay,
      resumePlayback,
      seekTo,
      skip,
      next,
      previous,
      setRate,
      setQuality,
      toggleAudioOnly,
      setMinimized,
      close,
    }),
    [
      player,
      current,
      queue,
      queueIndex,
      status,
      isPlaying,
      position,
      duration,
      buffered,
      error,
      isAudioOnly,
      rate,
      qualityId,
      minimized,
      play,
      togglePlay,
      resumePlayback,
      seekTo,
      skip,
      next,
      previous,
      setRate,
      setQuality,
      toggleAudioOnly,
      close,
    ]
  );

  return <PlaybackContext.Provider value={value}>{children}</PlaybackContext.Provider>;
}

export function usePlayback() {
  const ctx = useContext(PlaybackContext);
  if (!ctx) throw new Error('usePlayback must be used inside PlaybackProvider');
  return ctx;
}
