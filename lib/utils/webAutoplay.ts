import { Platform } from 'react-native';

/**
 * Browsers refuse to start playback until the user has interacted with the
 * document. The web player in `expo-video` calls `HTMLMediaElement.play()`
 * internally and does not handle the rejected promise, which surfaces as an
 * uncaught error. Swallowing just that rejection keeps the console clean —
 * the player simply stays paused until the user presses play.
 */
export function installWebAutoplayGuard(): () => void {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return () => undefined;

  const handler = (event: PromiseRejectionEvent) => {
    const reason = event.reason as { name?: string; message?: string } | undefined;
    if (!reason) return;
    const name = reason.name ?? '';
    const message = reason.message ?? '';
    // `NotAllowedError`: the browser blocks playback before the first gesture.
    // `AbortError`: a pending play() was interrupted by a new load request,
    // which happens while switching between quality renditions.
    if (
      name === 'NotAllowedError' ||
      name === 'AbortError' ||
      /play\(\) failed|NotAllowedError|interrupted by a new load request/i.test(message)
    ) {
      event.preventDefault();
    }
  };

  window.addEventListener('unhandledrejection', handler);
  return () => window.removeEventListener('unhandledrejection', handler);
}
