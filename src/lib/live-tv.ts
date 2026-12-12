export const LIVE_CATEGORIES = ["All", "24/7 Anime & Cartoons", "News", "Sports Highlights", "Movies & Series", "Space & Nature"] as const;
export type LiveCategory = typeof LIVE_CATEGORIES[number];
export type LiveChannel = {
  id: string; name: string; category: Exclude<LiveCategory, "All">;
  tag: string; description: string; language: string; url: string; publisher: string;
  unavailableReason?: string;
};

// Broadcaster/FAST distributor feeds only. No paid-channel restreams or third-party unlockers.
// Manifests were checked on 2026-12-12; publishers may change feeds or geographic availability.
export const LIVE_CHANNELS: LiveChannel[] = [
  { id: "bloomberg", name: "Bloomberg TV", category: "News", tag: "BTV", description: "Global markets, business, and breaking financial news.", language: "English", url: "https://bloomberg.com/media-manifest/streams/us.m3u8", publisher: "Bloomberg" },
  { id: "sky", name: "Sky News", category: "News", tag: "SKY", description: "Breaking news and world coverage.", language: "English", url: "", publisher: "Sky News", unavailableReason: "A usable public native HLS feed could not be confirmed." },
  { id: "redbull", name: "Red Bull TV", category: "Sports Highlights", tag: "RB", description: "Action sports, adventure, and athlete stories.", language: "English", url: "https://3ea22335.wurl.com/master/f36d25e7e52f1ba8d7e56eb859c636563214f541/UmFrdXRlblRWLWdiX1JlZEJ1bGxUVl9ITFM/playlist.m3u8", publisher: "Red Bull / Wurl" },
  { id: "retrocrush", name: "RetroCrush", category: "24/7 Anime & Cartoons", tag: "RC", description: "Classic anime, all day and all night.", language: "English / Japanese", url: "https://linear-899.frequency.stream/dist/cineverse/899/hls/master/playlist.m3u8", publisher: "Cineverse / RetroCrush" },
  { id: "cartoons", name: "Toon Time", category: "24/7 Anime & Cartoons", tag: "TOON", description: "A round-the-clock collection of vintage cartoons.", language: "English", url: "https://playout.vidiyo.com/api/v1/streams/m9a4ueygv2dtetpxmjicauwey8mn3e0c/playlist/1080p.m3u8", publisher: "Toon Time / Vidiyo" },
  { id: "filmrise", name: "FilmRise Classic TV", category: "Movies & Series", tag: "FR", description: "Timeless television and familiar favorites.", language: "English", url: "https://d2tv4k5moji5m7.cloudfront.net/v1/master/3722c60a815c199d9c0ef36c5b73da68a62b09d1/cc-lu4pzh9l4b57p/master.m3u8", publisher: "FilmRise" },
  { id: "nasa", name: "NASA TV HD", category: "Space & Nature", tag: "NASA", description: "Space exploration, science, and mission coverage.", language: "English", url: "", publisher: "NASA", unavailableReason: "The public HLS feed returns unavailable media variants." },
  { id: "wildearth", name: "WildEarth", category: "Space & Nature", tag: "WE", description: "Wildlife encounters from the heart of the wilderness.", language: "English", url: "https://dqga3jatxofgx.cloudfront.net/WildEarth.m3u8", publisher: "WildEarth" },
];

export const SLEEP_MINUTES = [15, 30, 45, 60] as const;
export function sleepDeadline(minutes: number, now: number): number | null {
  return SLEEP_MINUTES.some(value => value === minutes) ? now + minutes * 60_000 : null;
}
export function channelsInCategory(category: LiveCategory): LiveChannel[] {
  return category === "All" ? LIVE_CHANNELS : LIVE_CHANNELS.filter(channel => channel.category === category);
}
export function playableChannel(id: string | undefined): LiveChannel | undefined {
  return LIVE_CHANNELS.find(channel => channel.id === id && channel.url && !channel.unavailableReason);
}