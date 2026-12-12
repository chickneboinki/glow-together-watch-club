import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Radio, Play, ArrowUpRight, Tv, Search, Trophy, Check, Globe } from "lucide-react";
import { Shell } from "@/components/fx/Shell";
import { CustomPlayer } from "@/components/player";
import { Button } from "@/components/ui/button";
import { LIVE_CATEGORIES, LIVE_CHANNELS, channelsInCategory, playableChannel, type LiveCategory } from "@/lib/live-tv";
import { cn } from "@/lib/utils";
import { z } from "zod";

export const Route = createFileRoute("/live")({
  validateSearch: z.object({ category: z.string().optional(), channel: z.string().optional(), q: z.string().optional() }),
  head: () => ({ meta: [
    { title: "American Live TV & Free Sports — BirchOS TV" },
    { name: "description", content: "Explore American English live news, local stations, free sports, classic television and cartoons with BirchOS TV's native cinema player." },
    { property: "og:title", content: "American Live TV & Free Sports — BirchOS TV" },
    { property: "og:description", content: "Your American English channel guide. Free broadcaster streams, sports and a cinema player." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: LiveTV,
});

function LiveTV() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const category: LiveCategory = LIVE_CATEGORIES.find(value => value === search.category) ?? "All";
  const selectedId = playableChannel(search.channel)?.id ?? "bloomberg";
  const [autoPlay, setAutoPlay] = useState(false);
  const [error, setError] = useState("");
  const [visibleCount, setVisibleCount] = useState(60);
  useEffect(() => setVisibleCount(60), [category, search.q]);
  const selected = playableChannel(selectedId);
  const servers = useMemo(() => selected ? [{ id: selected.id, name: selected.name, url: selected.url, type: "hls" as const, priority: 0 }] : [], [selected]);
  const channels = channelsInCategory(category, search.q);
  const channelNumbers = useMemo(() => new Map(LIVE_CHANNELS.map((channel, index) => [channel.id, index + 1])), []);
  if (!selected) return null;
  const tune = (id: string) => {
    if (!playableChannel(id)) return;
    void navigate({ search: previous => ({ ...previous, channel: id }), resetScroll: false });
    setAutoPlay(true); setError("");
  };
  return <Shell>
    <div className="live-page mx-auto max-w-[1440px] pt-8 sm:pt-12">
      <div className="live-heading mb-8">
        <div className="min-w-0"><p className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-primary"><Radio className="size-4" />The American collection</p><h1 className="font-display text-4xl font-extrabold sm:text-5xl">Good TV. Always on.</h1><p className="mt-3 text-sm text-muted-foreground">Live news, familiar favorites, and your next sports obsession.</p></div>
        <div className="live-collection-badge"><Globe className="size-4" /><span>US · English</span><span className="live-dot" /><span>{LIVE_CHANNELS.length} channel feeds</span></div>
      </div>
      <section className="live-now grid min-w-0 items-center gap-6 lg:grid-cols-[minmax(0,2.4fr)_minmax(240px,1fr)]" aria-label="Now watching">
        <div className="min-w-0"><CustomPlayer title={selected.name} servers={servers} storageKey="birchos-live-tv" live ambientGlow autoPlay={autoPlay} maxRetries={1} onPlaybackError={() => setError(`${selected.name}'s broadcaster stream is unavailable right now or restricted in your region. Try another channel or retry the stream.`)} />{error && <p className="mt-3 text-sm text-destructive" role="alert">{error}</p>}</div>
        <div className="min-w-0 px-4 pb-4 lg:px-2 lg:pb-0">
          <span className="live-on-air"><span className="live-dot" />NOW WATCHING</span>
          <h2 className="mt-4 font-display text-2xl font-bold">{selected.name}</h2>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground">{selected.description}</p>
          <div className="mt-5 flex flex-wrap gap-2"><span className="live-pill">{selected.category}</span><span className="live-pill">US · English</span></div>
          <p className="mt-4 text-xs text-muted-foreground">{selected.publisher} · {selected.unverified ? "Playlist feed · playback unverified" : "Free to watch"}</p>
          <Button variant="ghost" className="mt-5 px-0 text-primary" onClick={() => { const next = LIVE_CHANNELS[(LIVE_CHANNELS.findIndex(channel => channel.id === selected.id) + 1) % LIVE_CHANNELS.length]; if (next) tune(next.id); }}>Next channel<ArrowUpRight className="size-4" /></Button>
        </div>
      </section>
      <section className="live-sports-note mt-7"><Trophy className="size-5 shrink-0 text-primary" /><div className="min-w-0"><h2 className="text-sm font-bold">More sports. No subscription.</h2><p className="mt-1 text-xs leading-relaxed text-muted-foreground">Free sports news, highlights, outdoor action and select events. Not a paid NFL, NBA or NHL game package.</p></div><Button variant="outline" size="sm" className="shrink-0" onClick={() => void navigate({ search: previous => ({ ...previous, category: "Sports Highlights", q: undefined }), resetScroll: false })}>Explore sports<ArrowUpRight /></Button></section>
      <section className="mt-10" aria-label="Channel guide">
        <div className="live-guide-heading mb-5"><h2 className="flex items-center gap-2 font-display text-xl font-bold"><Tv className="size-5" />Channel guide <span className="live-count">{channels.length}</span></h2><label className="live-search"><Search className="size-4 shrink-0" /><input aria-label="Search channels" placeholder="Find your channel…" value={search.q ?? ""} onChange={event => void navigate({ search: previous => ({ ...previous, q: event.target.value || undefined }), replace: true, resetScroll: false })} /></label></div>
        <div className="mb-6 flex gap-2 overflow-x-auto pb-2" role="tablist" aria-label="Channel categories">{LIVE_CATEGORIES.map(value => <Button key={value} role="tab" aria-selected={category === value} variant={category === value ? "default" : "secondary"} size="sm" className="shrink-0" onClick={() => void navigate({ search: previous => ({ ...previous, category: value }), resetScroll: false })}>{value}</Button>)}</div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3" role="tabpanel" aria-label={category}>
          {channels.slice(0, visibleCount).map(channel => <button type="button" key={channel.id} className={cn("live-channel", selectedId === channel.id && "live-channel-selected")} data-category={channel.category} onClick={() => tune(channel.id)} aria-pressed={selectedId === channel.id} aria-label={`Watch ${channel.name}`}>
            <span className="live-card-top"><span className="live-card-number">CH {String(channelNumbers.get(channel.id) ?? 0).padStart(2, "0")}</span><span className="live-card-status"><span className="live-dot" />{selectedId === channel.id ? "SELECTED" : channel.unverified ? "UNVERIFIED" : "LIVE"}</span></span>
            <span className="live-card-main"><span className="live-channel-logo">{channel.tag}</span><span className="min-w-0"><span className="block truncate text-base font-bold">{channel.name}</span><span className="mt-1 block truncate text-xs text-muted-foreground">{channel.publisher}</span></span><span className="live-card-play">{selectedId === channel.id ? <Check className="size-4" /> : <Play className="size-4" />}</span></span>
            <span className="live-card-description">{channel.description}</span><span className="live-card-bottom"><span>{channel.category}</span><span>US · EN</span></span>
          </button>)}
        </div>
        {channels.length > visibleCount && <div className="mt-6 flex items-center justify-center gap-4"><span className="text-xs text-muted-foreground">{visibleCount} of {channels.length} feeds</span><Button variant="outline" onClick={() => setVisibleCount(count => count + 60)}>Show more channels</Button></div>}
        {channels.length === 0 && <div className="live-empty"><Tv className="mx-auto mb-3 size-7 text-muted-foreground" /><h3 className="font-semibold">No channels found</h3><p className="mt-2 text-sm text-muted-foreground">Try another name or category.</p><Button variant="outline" className="mt-4" onClick={() => void navigate({ search: previous => ({ ...previous, category: "All", q: undefined }), resetScroll: false })}>Show all channels</Button></div>}
        <div className="mt-8 border-t border-border pt-5 text-xs leading-relaxed text-muted-foreground"><p>American English playlist feeds, including untested links. Some may be offline, region-restricted or scheduled rather than 24/7. HTTP feeds may be blocked on secure pages.</p><p className="mt-2">Playlist references: <a className="underline underline-offset-4" href="https://github.com/iptv-org/iptv" target="_blank" rel="noreferrer">iptv-org</a> · <a className="underline underline-offset-4" href="https://github.com/Free-TV/IPTV" target="_blank" rel="noreferrer">Free-TV/IPTV</a>. Bulk entries were imported without playback checks; non-English, non-US and unidentified IP-address restreams are excluded.</p></div>
      </section>
    </div>
  </Shell>;
}
