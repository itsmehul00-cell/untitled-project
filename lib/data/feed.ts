import { VideoItem, VIDEOS } from './catalog';

export type FeedPage = {
  items: VideoItem[];
  fetchedAt: number;
  fromCache: boolean;
};

const MAX_CACHED_FEEDS = 6;
const feedCache = new Map<string, FeedPage>();

export class FeedError extends Error {
  constructor(message = 'Could not reach the content service') {
    super(message);
    this.name = 'FeedError';
  }
}

function buildPage(category: string): VideoItem[] {
  if (category === 'All') return [...VIDEOS];
  const direct = VIDEOS.filter((v) => v.category === category);
  const rest = VIDEOS.filter((v) => v.category !== category);
  return [...direct, ...rest];
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Simulates a paginated network request against the content service.
 * Results are memoised in a small bounded LRU-ish cache so scrolling back
 * through categories never re-hits the network.
 */
export async function fetchFeed(
  category: string,
  options: { simulateOffline?: boolean; forceRefresh?: boolean } = {}
): Promise<FeedPage> {
  if (options.simulateOffline) {
    await wait(500);
    throw new FeedError('You appear to be offline. Check your connection and try again.');
  }

  const cached = feedCache.get(category);
  if (cached && !options.forceRefresh) {
    await wait(120);
    return { ...cached, fromCache: true };
  }

  await wait(options.forceRefresh ? 700 : 420);
  const page: FeedPage = { items: buildPage(category), fetchedAt: Date.now(), fromCache: false };

  if (feedCache.size >= MAX_CACHED_FEEDS) {
    const oldest = feedCache.keys().next().value;
    if (oldest) feedCache.delete(oldest);
  }
  feedCache.set(category, page);
  return page;
}

export function clearFeedCache() {
  feedCache.clear();
}
