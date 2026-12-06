/**
 * Catalog / Data & Stream Layer.
 *
 * Every entry points at a publicly reachable media rendition so the app can
 * actually stream. Video assets expose several quality renditions plus (where
 * available) a dedicated audio-only rendition, which powers the "Audio-Only"
 * mode without re-encoding anything on the fly.
 */

export type QualityOption = {
  id: string;
  label: string;
  url: string;
  note: string;
};

export type VideoKind = 'video' | 'audio';

export type VideoItem = {
  id: string;
  title: string;
  channel: string;
  channelId: string;
  channelAvatar: string;
  channelVerified: boolean;
  thumbnail: string;
  kind: VideoKind;
  duration: number;
  views: number;
  publishedAt: string;
  description: string;
  category: string;
  tags: string[];
  src: string;
  qualities: QualityOption[];
  audioSrc?: string;
};

export type Channel = {
  id: string;
  name: string;
  avatar: string;
  verified: boolean;
  accent: string;
  subscribers: number;
};

const pexels = (id: number, w = 800) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w}`;

const MUX_BBB = 'https://test-streams.mux.dev/x36xhzz';
const MUX_TOS = 'https://test-streams.mux.dev/tos_ismc';
const BIPBOP =
  'https://devstreaming-cdn.apple.com/videos/streaming/examples/bipbop_4x3';
const W3 = 'https://media.w3.org/2010/05';
const TVUK = 'https://test-videos.co.uk/vids';
const BLENDER = 'https://download.blender.org/demo/movies';
const BLENDER_TOS = `${BLENDER}/ToS`;

const ago = (days: number, hours = 0) =>
  new Date(Date.now() - (days * 24 + hours) * 3600 * 1000).toISOString();

export const CHANNELS: Channel[] = [
  {
    id: 'blender-studio',
    name: 'Blender Studio',
    avatar: pexels(3182797, 200),
    verified: true,
    accent: '#E87D0D',
    subscribers: 2_400_000,
  },
  {
    id: 'apple-dev',
    name: 'Apple Developer',
    avatar: pexels(623167, 200),
    verified: true,
    accent: '#0F8CEB',
    subscribers: 890_000,
  },
  {
    id: 'frame-by-frame',
    name: 'Frame by Frame',
    avatar: pexels(1181677, 200),
    verified: true,
    accent: '#7A5AF8',
    subscribers: 640_000,
  },
  {
    id: 'reef-camera',
    name: 'Reef Camera',
    avatar: pexels(260689, 200),
    verified: false,
    accent: '#0BA5EC',
    subscribers: 128_000,
  },
  {
    id: 'open-clips',
    name: 'Open Clips',
    avatar: pexels(270360, 200),
    verified: false,
    accent: '#12B76A',
    subscribers: 74_000,
  },
  {
    id: 'ambient-sessions',
    name: 'Ambient Sessions',
    avatar: pexels(1458694, 200),
    verified: true,
    accent: '#EE46BC',
    subscribers: 1_100_000,
  },
  {
    id: 'quick-cast',
    name: 'Quick Cast',
    avatar: pexels(4496261, 200),
    verified: false,
    accent: '#F79009',
    subscribers: 52_000,
  },
];

const channel = (id: string) => {
  const found = CHANNELS.find((c) => c.id === id)!;
  return found;
};

const quality = (
  id: string,
  label: string,
  url: string,
  note: string
): QualityOption => ({ id, label, url, note });

export const VIDEOS: VideoItem[] = [
  {
    id: 'bbb-hd',
    title: 'Big Buck Bunny — Full Open Movie (HD Remaster)',
    channel: 'Blender Studio',
    channelId: 'blender-studio',
    channelAvatar: channel('blender-studio').avatar,
    channelVerified: true,
    thumbnail: pexels(2422295),
    kind: 'video',
    duration: 634,
    views: 18_400_000,
    publishedAt: ago(412),
    description:
      'A giant rabbit with a heart bigger than his belly takes on three tormenting rodents. The classic Blender Foundation open movie, streamed here in a fully adaptive HLS ladder so you can pick the quality that suits your connection.',
    category: 'Animation',
    tags: ['animation', 'open movie', 'blender', 'hd'],
    src: `${MUX_BBB}/url_0/193039199_mp4_h264_aac_hd_7.m3u8`,
    qualities: [
      quality('auto', 'Auto', `${MUX_BBB}/x36xhzz.m3u8`, 'Adaptive'),
      quality('1080', '1080p', `${MUX_BBB}/url_8/193039199_mp4_h264_aac_fhd_7.m3u8`, '6.2 Mbps'),
      quality('720', '720p', `${MUX_BBB}/url_0/193039199_mp4_h264_aac_hd_7.m3u8`, '2.1 Mbps'),
      quality('480', '480p', `${MUX_BBB}/url_6/193039199_mp4_h264_aac_hq_7.m3u8`, '0.8 Mbps'),
      quality('380', '380p', `${MUX_BBB}/url_4/193039199_mp4_h264_aac_7.m3u8`, '0.5 Mbps'),
      quality('240', '240p', `${MUX_BBB}/url_2/193039199_mp4_h264_aac_ld_7.m3u8`, '0.2 Mbps'),
    ],
  },
  {
    id: 'tears-of-steel',
    title: 'Tears of Steel — Live Action Open Movie',
    channel: 'Blender Studio',
    channelId: 'blender-studio',
    channelAvatar: channel('blender-studio').avatar,
    channelVerified: true,
    thumbnail: pexels(4158297),
    kind: 'video',
    duration: 734,
    views: 9_120_000,
    publishedAt: ago(388),
    description:
      'Scientists in a future Amsterdam attempt to undo the damage of a mysterious weapon. Ships with a separate audio-only rendition, which is what the Audio-Only mode uses to keep decoding load off your phone.',
    category: 'Animation',
    tags: ['animation', 'open movie', 'sci-fi', 'live action'],
    src: `${MUX_TOS}/tos_1080p/index.m3u8`,
    qualities: [
      quality('auto', 'Auto', `${MUX_TOS}/tos_1080p/index.m3u8`, '1080p HLS'),
      quality('720', '720p', `${BLENDER_TOS}/tears_of_steel_720p.mov`, 'Progressive'),
    ],
    audioSrc: `${MUX_TOS}/tos_audio/index.m3u8`,
  },
  {
    id: 'bipbop-advanced',
    title: 'BipBop — Multi-Bitrate HLS Reference Stream',
    channel: 'Apple Developer',
    channelId: 'apple-dev',
    channelAvatar: channel('apple-dev').avatar,
    channelVerified: true,
    thumbnail: pexels(1595244),
    kind: 'video',
    duration: 1800,
    views: 3_240_000,
    publishedAt: ago(28),
    description:
      'Apple’s multi-rendition HLS reference stream: four video gears plus a dedicated audio-only rendition. A handy way to compare how quality switching feels on a slow connection.',
    category: 'Tech',
    tags: ['hls', 'developer', 'reference stream', 'adaptive'],
    src: `${BIPBOP}/gear4/prog_index.m3u8`,
    qualities: [
      quality('auto', 'Auto', `${BIPBOP}/gear4/prog_index.m3u8`, '720p'),
      quality('480', '480p', `${BIPBOP}/gear3/prog_index.m3u8`, '991 kbps'),
      quality('360', '360p', `${BIPBOP}/gear2/prog_index.m3u8`, '649 kbps'),
      quality('240', '240p', `${BIPBOP}/gear1/prog_index.m3u8`, '232 kbps'),
    ],
    audioSrc: `${BIPBOP}/gear0/prog_index.m3u8`,
  },
  {
    id: 'sintel-trailer',
    title: 'Sintel — Official Trailer',
    channel: 'Blender Studio',
    channelId: 'blender-studio',
    channelAvatar: channel('blender-studio').avatar,
    channelVerified: true,
    thumbnail: pexels(1585325),
    kind: 'video',
    duration: 52,
    views: 6_700_000,
    publishedAt: ago(560),
    description:
      'A girl searches for the dragon she once raised. The classic 48-second Sintel trailer — small, sharp and quick to buffer even on a patchy signal.',
    category: 'Animation',
    tags: ['trailer', 'sintel', 'animation'],
    src: `${W3}/sintel/trailer.mp4`,
    qualities: [quality('auto', 'Auto', `${W3}/sintel/trailer.mp4`, 'Progressive')],
  },
  {
    id: 'bunny-trailer',
    title: 'Big Buck Bunny — Official Trailer',
    channel: 'Blender Studio',
    channelId: 'blender-studio',
    channelAvatar: channel('blender-studio').avatar,
    channelVerified: true,
    thumbnail: pexels(1261728),
    kind: 'video',
    duration: 33,
    views: 4_900_000,
    publishedAt: ago(620),
    description:
      'A fluffy protagonist, three hungry rodents and one very large carrot. The original 33-second Big Buck Bunny trailer.',
    category: 'Animation',
    tags: ['trailer', 'bunny', 'animation'],
    src: `${W3}/bunny/trailer.mp4`,
    qualities: [quality('auto', 'Auto', `${W3}/bunny/trailer.mp4`, 'Progressive')],
  },
  {
    id: 'long-take',
    title: 'The Long Take — A Five Minute Single Shot',
    channel: 'Frame by Frame',
    channelId: 'frame-by-frame',
    channelAvatar: channel('frame-by-frame').avatar,
    channelVerified: true,
    thumbnail: pexels(534164),
    kind: 'video',
    duration: 300,
    views: 812_000,
    publishedAt: ago(11),
    description:
      'Five minutes, one unbroken take. A good stress test for background playback: leave the app, lock the screen, and the audio keeps rolling exactly where you left it.',
    category: 'Travel',
    tags: ['cinematography', 'single shot', 'long form'],
    src: `${W3}/video/movie_300.mp4`,
    qualities: [quality('auto', 'Auto', `${W3}/video/movie_300.mp4`, 'Progressive')],
  },
  {
    id: 'jellyfish',
    title: 'Jellyfish Drift — 10 Second Clip',
    channel: 'Reef Camera',
    channelId: 'reef-camera',
    channelAvatar: channel('reef-camera').avatar,
    channelVerified: false,
    thumbnail: pexels(2426086),
    kind: 'video',
    duration: 10,
    views: 240_000,
    publishedAt: ago(3),
    description:
      'Ten seconds of a moon jelly drifting through the current. Lightweight enough to stream on a capped mobile plan.',
    category: 'Shorts',
    tags: ['shorts', 'nature', 'underwater'],
    src: `${TVUK}/jellyfish/mp4/h264/720/Jellyfish_720_10s_1MB.mp4`,
    qualities: [
      quality('auto', 'Auto', `${TVUK}/jellyfish/mp4/h264/720/Jellyfish_720_10s_1MB.mp4`, '1.0 MB'),
      quality('1080', '1080p', `${TVUK}/jellyfish/mp4/h264/1080/Jellyfish_1080_10s_1MB.mp4`, '1.0 MB'),
      quality('360', '360p', `${TVUK}/jellyfish/mp4/h264/360/Jellyfish_360_10s_1MB.mp4`, '1.0 MB'),
    ],
  },
  {
    id: 'sintel-clip',
    title: 'Sintel — Short Scene Test Clip',
    channel: 'Blender Studio',
    channelId: 'blender-studio',
    channelAvatar: channel('blender-studio').avatar,
    channelVerified: true,
    thumbnail: pexels(3183150),
    kind: 'video',
    duration: 10,
    views: 512_000,
    publishedAt: ago(9),
    description:
      'A ten second slice from Sintel, encoded at three different resolutions so you can compare quality switching instantly.',
    category: 'Shorts',
    tags: ['shorts', 'sintel', 'test'],
    src: `${TVUK}/sintel/mp4/h264/720/Sintel_720_10s_1MB.mp4`,
    qualities: [
      quality('auto', 'Auto', `${TVUK}/sintel/mp4/h264/720/Sintel_720_10s_1MB.mp4`, '1.0 MB'),
      quality('1080', '1080p', `${TVUK}/sintel/mp4/h264/1080/Sintel_1080_10s_1MB.mp4`, '1.0 MB'),
      quality('360', '360p', `${TVUK}/sintel/mp4/h264/360/Sintel_360_10s_1MB.mp4`, '1.0 MB'),
    ],
  },
  {
    id: 'bbb-clip',
    title: 'Big Buck Bunny — 10 Second Preview',
    channel: 'Blender Studio',
    channelId: 'blender-studio',
    channelAvatar: channel('blender-studio').avatar,
    channelVerified: true,
    thumbnail: pexels(2079246),
    kind: 'video',
    duration: 10,
    views: 1_040_000,
    publishedAt: ago(21),
    description:
      'The ten second preview cut of Big Buck Bunny, available in 360p, 720p and 1080p.',
    category: 'Shorts',
    tags: ['shorts', 'bunny', 'preview'],
    src: `${TVUK}/bigbuckbunny/mp4/h264/720/Big_Buck_Bunny_720_10s_1MB.mp4`,
    qualities: [
      quality('auto', 'Auto', `${TVUK}/bigbuckbunny/mp4/h264/720/Big_Buck_Bunny_720_10s_1MB.mp4`, '1.0 MB'),
      quality('1080', '1080p', `${TVUK}/bigbuckbunny/mp4/h264/1080/Big_Buck_Bunny_1080_10s_1MB.mp4`, '1.0 MB'),
      quality('360', '360p', `${TVUK}/bigbuckbunny/mp4/h264/360/Big_Buck_Bunny_360_10s_1MB.mp4`, '1.0 MB'),
    ],
  },
  {
    id: 'clip-30',
    title: 'Sunset Timelapse — 30 Second Cut',
    channel: 'Open Clips',
    channelId: 'open-clips',
    channelAvatar: channel('open-clips').avatar,
    channelVerified: false,
    thumbnail: pexels(1370296),
    kind: 'video',
    duration: 30,
    views: 96_000,
    publishedAt: ago(2),
    description: 'Thirty seconds of golden hour over the ridge line.',
    category: 'Shorts',
    tags: ['shorts', 'timelapse', 'nature'],
    src: 'https://download.samplelib.com/mp4/sample-30s.mp4',
    qualities: [quality('auto', 'Auto', 'https://download.samplelib.com/mp4/sample-30s.mp4', 'Progressive')],
  },
  {
    id: 'clip-20',
    title: 'City Bikes — 20 Second Ride',
    channel: 'Open Clips',
    channelId: 'open-clips',
    channelAvatar: channel('open-clips').avatar,
    channelVerified: false,
    thumbnail: pexels(1007783),
    kind: 'video',
    duration: 20,
    views: 61_000,
    publishedAt: ago(5),
    description: 'A twenty second clip of a morning ride through the old town.',
    category: 'Shorts',
    tags: ['shorts', 'city', 'cycling'],
    src: 'https://download.samplelib.com/mp4/sample-20s.mp4',
    qualities: [quality('auto', 'Auto', 'https://download.samplelib.com/mp4/sample-20s.mp4', 'Progressive')],
  },
  {
    id: 'clip-15',
    title: 'Studio Session — 15 Second Take',
    channel: 'Open Clips',
    channelId: 'open-clips',
    channelAvatar: channel('open-clips').avatar,
    channelVerified: false,
    thumbnail: pexels(2111013),
    kind: 'video',
    duration: 16,
    views: 48_000,
    publishedAt: ago(7),
    description: 'A short studio take used to test the buffer behaviour of the player.',
    category: 'Shorts',
    tags: ['shorts', 'studio', 'test'],
    src: 'https://download.samplelib.com/mp4/sample-15s.mp4',
    qualities: [quality('auto', 'Auto', 'https://download.samplelib.com/mp4/sample-15s.mp4', 'Progressive')],
  },
  {
    id: 'clip-10',
    title: 'Morning Kitchen — 10 Second Bite',
    channel: 'Open Clips',
    channelId: 'open-clips',
    channelAvatar: channel('open-clips').avatar,
    channelVerified: false,
    thumbnail: pexels(414612),
    kind: 'video',
    duration: 10,
    views: 37_000,
    publishedAt: ago(13),
    description: 'Ten seconds of morning light in the kitchen.',
    category: 'Shorts',
    tags: ['shorts', 'food', 'lifestyle'],
    src: 'https://download.samplelib.com/mp4/sample-10s.mp4',
    qualities: [quality('auto', 'Auto', 'https://download.samplelib.com/mp4/sample-10s.mp4', 'Progressive')],
  },
  {
    id: 'clip-05',
    title: 'Desert Glimpse — 5 Second Loop',
    channel: 'Open Clips',
    channelId: 'open-clips',
    channelAvatar: channel('open-clips').avatar,
    channelVerified: false,
    thumbnail: pexels(325185),
    kind: 'video',
    duration: 6,
    views: 22_000,
    publishedAt: ago(19),
    description: 'A five second loop — the smallest clip in the catalog.',
    category: 'Shorts',
    tags: ['shorts', 'desert', 'loop'],
    src: 'https://download.samplelib.com/mp4/sample-5s.mp4',
    qualities: [quality('auto', 'Auto', 'https://download.samplelib.com/mp4/sample-5s.mp4', 'Progressive')],
  },
  {
    id: 'ambient-session-one',
    title: 'Ambient Session I — Focus Loop',
    channel: 'Ambient Sessions',
    channelId: 'ambient-sessions',
    channelAvatar: channel('ambient-sessions').avatar,
    channelVerified: true,
    thumbnail: pexels(4148845),
    kind: 'audio',
    duration: 373,
    views: 3_950_000,
    publishedAt: ago(96),
    description:
      'A six minute ambient loop recorded for deep work. Audio only — play it with the screen off and let the foreground service keep the audio session alive.',
    category: 'Music',
    tags: ['music', 'ambient', 'focus', 'audio only'],
    src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',    qualities: [quality('auto', 'Audio only', 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3', '56 kbps')],
  },
  {
    id: 'ambient-session-two',
    title: 'Ambient Session II — Night Drive',
    channel: 'Ambient Sessions',
    channelId: 'ambient-sessions',
    channelAvatar: channel('ambient-sessions').avatar,
    channelVerified: true,
    thumbnail: pexels(2709388),
    kind: 'audio',
    duration: 426,
    views: 1_870_000,
    publishedAt: ago(140),
    description:
      'Seven minutes of pulsing synth for late night driving. Toggle Audio-Only before you lock the phone to save both battery and data.',
    category: 'Music',
    tags: ['music', 'ambient', 'night', 'audio only'],
    src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
    qualities: [quality('auto', 'Audio only', 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3', '128 kbps')],
  },
  {
    id: 'podcast-intro',
    title: 'The Daily Signal — Intro Sting',
    channel: 'Quick Cast',
    channelId: 'quick-cast',
    channelAvatar: channel('quick-cast').avatar,
    channelVerified: false,
    thumbnail: pexels(1662135),
    kind: 'audio',
    duration: 3,
    views: 15_000,
    publishedAt: ago(1),
    description: 'Three seconds of the intro sting. Handy for testing lock screen metadata.',
    category: 'Podcasts',
    tags: ['podcast', 'audio only', 'sting'],
    src: 'https://download.samplelib.com/mp3/sample-3s.mp3',
    qualities: [quality('auto', 'Audio only', 'https://download.samplelib.com/mp3/sample-3s.mp3', '112 kbps')],
  },
  {
    id: 'podcast-daily',
    title: 'The Daily Signal — Episode 214',
    channel: 'Quick Cast',
    channelId: 'quick-cast',
    channelAvatar: channel('quick-cast').avatar,
    channelVerified: false,
    thumbnail: pexels(3766111),
    kind: 'audio',
    duration: 10,
    views: 42_000,
    publishedAt: ago(4),
    description: 'A short episode on building offline-first video pipelines.',
    category: 'Podcasts',
    tags: ['podcast', 'episode', 'audio only'],
    src: 'https://download.samplelib.com/mp3/sample-9s.mp3',
    qualities: [quality('auto', 'Audio only', 'https://download.samplelib.com/mp3/sample-9s.mp3', '80 kbps')],
  },
  {
    id: 'podcast-interview',
    title: 'The Daily Signal — Interview Snippet',
    channel: 'Quick Cast',
    channelId: 'quick-cast',
    channelAvatar: channel('quick-cast').avatar,
    channelVerified: false,
    thumbnail: pexels(5198251),
    kind: 'audio',
    duration: 13,
    views: 31_000,
    publishedAt: ago(8),
    description: 'Thirteen seconds of an interview about on-device media decoding.',
    category: 'Podcasts',
    tags: ['podcast', 'interview', 'audio only'],
    src: 'https://download.samplelib.com/mp3/sample-12s.mp3',
    qualities: [quality('auto', 'Audio only', 'https://download.samplelib.com/mp3/sample-12s.mp3', '80 kbps')],
  },
  {
    id: 'podcast-long',
    title: 'The Daily Signal — Extended Cut',
    channel: 'Quick Cast',
    channelId: 'quick-cast',
    channelAvatar: channel('quick-cast').avatar,
    channelVerified: false,
    thumbnail: pexels(5943481),
    kind: 'audio',
    duration: 19,
    views: 27_000,
    publishedAt: ago(15),
    description: 'The extended cut, including the full interview segment.',
    category: 'Podcasts',
    tags: ['podcast', 'extended', 'audio only'],
    src: 'https://download.samplelib.com/mp3/sample-15s.mp3',
    qualities: [quality('auto', 'Audio only', 'https://download.samplelib.com/mp3/sample-15s.mp3', '64 kbps')],
  },
];

export const CATEGORIES = [
  'All',
  'Animation',
  'Tech',
  'Travel',
  'Music',
  'Podcasts',
  'Shorts',
];

export function getVideoById(id: string): VideoItem | undefined {
  return VIDEOS.find((v) => v.id === id);
}

export function getChannelById(id: string): Channel | undefined {
  return CHANNELS.find((c) => c.id === id);
}

export function getRelated(item: VideoItem, limit = 8): VideoItem[] {
  const sameChannel = VIDEOS.filter((v) => v.id !== item.id && v.channelId === item.channelId);
  const sameCategory = VIDEOS.filter(
    (v) => v.id !== item.id && v.channelId !== item.channelId && v.category === item.category
  );
  const others = VIDEOS.filter(
    (v) => v.id !== item.id && v.channelId !== item.channelId && v.category !== item.category
  );
  return [...sameChannel, ...sameCategory, ...others].slice(0, limit);
}

export function searchVideos(query: string): VideoItem[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const terms = q.split(/\s+/);
  return VIDEOS.map((item) => {
    const haystack = [
      item.title,
      item.channel,
      item.category,
      item.description,
      ...item.tags,
    ]
      .join(' ')
      .toLowerCase();
    let score = 0;
    for (const term of terms) {
      if (!haystack.includes(term)) return null;
      if (item.title.toLowerCase().includes(term)) score += 3;
      if (item.channel.toLowerCase().includes(term)) score += 2;
      if (item.tags.some((t) => t.includes(term))) score += 2;
      score += 1;
    }
    return { item, score };
  })
    .filter((r): r is { item: VideoItem; score: number } => r !== null)
    .sort((a, b) => b.score - a.score)
    .map((r) => r.item);
}

export function defaultQuality(item: VideoItem): QualityOption {
  return item.qualities[0];
}

export function qualityById(item: VideoItem, id: string): QualityOption {
  return item.qualities.find((q) => q.id === id) ?? item.qualities[0];
}
