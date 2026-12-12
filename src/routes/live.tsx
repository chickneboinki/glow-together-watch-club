import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Radio, Play, ArrowUpRight, Tv } from "lucide-react";
import { Shell } from "@/components/fx/Shell";
import { CustomPlayer } from "@/components/player";
import { Button } from "@/components/ui/button";
import { LIVE_CATEGORIES, LIVE_CHANNELS, channelsInCategory, playableChannel, type LiveCategory } from "@/lib/live-tv";
import { cn } from "@/lib/utils";
import { z } from "zod";

export const Route = createFileRoute("/live")({
  validateSearch: z.object({ category: z.string().optional(), channel: z.string().optional() }),
  head: () => ({ meta: [
    { title: "Live TV & 24/7 Channels — BirchOS TV" },
    { name: "description", content: "Watch free live news, classic anime, cartoons, sports highlights, and space and nature channels on BirchOS TV." },
    { property: "og:title", content: "Live TV & 24/7 Channels — BirchOS TV" },
    { property: "og:description", content: "Tune into free broadcaster streams with BirchOS TV's native cinema player." },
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
  const selected = LIVE_CHANNELS.find(channel => channel.id === selectedId) ?? LIVE_CHANNELS[0];
  const servers = useMemo(() => selected ? [{ id: selected.id, name: selected.name, url: selected.url, type: "hls" as const, priority: 0 }] : [], [selected]);
  const channels = channelsInCategory(category);
  if (!selected) return null;
  const tune = (id: string) => { if (!playableChannel(id)) return; void navigate({ search: previous => ({ ...previous, channel: id }), resetScroll: false }); setAutoPlay(true); setError(""); };
  return <Shell>
    <div className="live-page mx-auto max-w-[1440px] pt-8 sm:pt-12">
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div><p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase text-primary"><Radio className="size-4" />On air · BirchOS TV</p><h1 className="font-display text-4xl font-extrabold sm:text-5xl">Live TV</h1><p className="mt-3 text-sm text-muted-foreground">A little news. A little nostalgia. Always something on.</p></div>
        <span className="flex items-center gap-2 text-xs text-muted-foreground"><span className="live-dot" />{LIVE_CHANNELS.filter(channel => !channel.unavailableReason).length} free channels</span>
      </div>
      <section className="grid min-w-0 items-center gap-6 lg:grid-cols-[minmax(0,2.4fr)_minmax(240px,1fr)]" aria-label="Now watching">
        <div className="min-w-0"><CustomPlayer title={selected.name} servers={servers} storageKey="birchos-live-tv" live ambientGlow autoPlay={autoPlay} maxRetries={1} onPlaybackError={() => setError("This channel is currently unavailable in your region. Try another channel or retry the stream.")} />{error && <p className="mt-3 text-sm text-destructive" role="alert">{error}</p>}</div>
        <div className="min-w-0 border-l border-border pl-5 lg:pl-7">
          <span className="live-on-air"><span className="live-dot" />NOW WATCHING</span>
          <h2 className="mt-4 font-display text-2xl font-bold">{selected.name}</h2>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground">{selected.description}</p>
          <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted-foreground"><span>{selected.language}</span><span>Free to watch</span></div>
          <p className="mt-3 text-xs text-muted-foreground">{selected.publisher}</p>
          <Button variant="ghost" className="mt-5 px-0 text-primary" onClick={() => { const playable = LIVE_CHANNELS.filter(channel => !channel.unavailableReason); const next = playable[(playable.findIndex(channel => channel.id === selected.id) + 1) % playable.length]; if (next) tune(next.id); }}>Next channel<ArrowUpRight className="size-4" /></Button>
        </div>
      </section>
      <section className="mt-10 border-t border-border pt-7" aria-label="Channel guide">
        <div className="mb-5 flex items-center justify-between"><h2 className="flex items-center gap-2 font-display text-xl font-bold"><Tv className="size-5" />Channel guide</h2><span className="text-xs text-muted-foreground">24/7 & live</span></div>
        <div className="mb-6 flex gap-2 overflow-x-auto pb-2" role="tablist" aria-label="Channel categories">{LIVE_CATEGORIES.map(value => <Button key={value} role="tab" aria-selected={category === value} variant={category === value ? "default" : "secondary"} size="sm" className="shrink-0" onClick={() => void navigate({ search: previous => ({ ...previous, category: value }), resetScroll: false })}>{value}</Button>)}</div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3" role="tabpanel" aria-label={category}>
          {channels.map(channel => <Button key={channel.id} variant="ghost" disabled={Boolean(channel.unavailableReason)} title={channel.unavailableReason} className={cn("live-channel", selectedId === channel.id && "live-channel-selected")} onClick={() => tune(channel.id)} aria-pressed={selectedId === channel.id}>
            <span className="live-channel-logo" data-channel={channel.id}>{channel.tag}</span>
            <span className="min-w-0 flex-1 text-left"><span className="block truncate text-sm font-bold">{channel.name}</span><span className="mt-1 block truncate text-xs text-muted-foreground">{channel.category}</span><span className="mt-2 flex items-center gap-1.5 text-[10px] text-primary">{!channel.unavailableReason && <span className="live-dot" />}{channel.unavailableReason ? "FEED UNAVAILABLE" : selectedId === channel.id ? "WATCHING" : "LIVE"}</span></span>
            <Play className="size-4 shrink-0 text-muted-foreground" />
          </Button>)}
        </div>
        <p className="mt-5 text-xs leading-relaxed text-muted-foreground">Streams are provided by their broadcasters. Availability varies by region and broadcast schedule.</p>
        <p className="mt-2 text-xs text-muted-foreground">Sky News and NASA are listed as unavailable until working public native feeds can be verified.</p>
      </section>
    </div>
  </Shell>;
}