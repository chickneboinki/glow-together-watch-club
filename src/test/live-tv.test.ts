import { describe, expect, it } from "vitest";
import { channelsInCategory, LIVE_CHANNELS, playableChannel, SLEEP_MINUTES, sleepDeadline } from "@/lib/live-tv";

describe("Live TV rules", () => {
  it("provides precisely the requested sleep timer choices", () => {
    expect(SLEEP_MINUTES).toEqual([15, 30, 45, 60]);
    expect(sleepDeadline(15, 1000)).toBe(901000);
    expect(sleepDeadline(30, 1000)).toBe(1801000);
    expect(sleepDeadline(45, 1000)).toBe(2701000);
    expect(sleepDeadline(60, 1000)).toBe(3601000);
    expect(sleepDeadline(0, 1000)).toBeNull();
  });
  it("only supplies public HTTPS HLS feeds for native playback", () => {
    expect(LIVE_CHANNELS.length).toBeGreaterThan(0);
    for (const channel of LIVE_CHANNELS.filter(channel => !channel.unavailableReason)) {
      expect(new URL(channel.url).protocol).toBe("https:");
      expect(new URL(channel.url).pathname.endsWith(".m3u8")).toBe(true);
    }
  });
  it("filters each requested category without losing channels from All", () => {
    expect(channelsInCategory("All")).toHaveLength(LIVE_CHANNELS.length);
    expect(channelsInCategory("24/7 Anime & Cartoons").map(channel => channel.id)).toEqual(["retrocrush", "cartoons"]);
    expect(channelsInCategory("News").map(channel => channel.id)).toEqual(["bloomberg", "sky"]);
    expect(channelsInCategory("Sports Highlights").map(channel => channel.id)).toEqual(["redbull"]);
    expect(channelsInCategory("Movies & Series").map(channel => channel.id)).toEqual(["filmrise"]);
    expect(channelsInCategory("Space & Nature").map(channel => channel.id)).toEqual(["nasa", "wildearth"]);
  });
  it("does not allow unavailable broadcasters to be selected for playback", () => {
    expect(playableChannel("sky")).toBeUndefined();
    expect(playableChannel("nasa")).toBeUndefined();
    expect(playableChannel("bloomberg")?.id).toBe("bloomberg");
    expect(playableChannel("redbull")?.id).toBe("redbull");
  });
});