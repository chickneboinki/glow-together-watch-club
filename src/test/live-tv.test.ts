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
    const sports = channelsInCategory("Sports Highlights");
    expect(sports.length).toBeGreaterThanOrEqual(5);
    expect(sports.every(channel => channel.category === "Sports Highlights")).toBe(true);
    expect(channelsInCategory("News").every(channel => channel.category === "News")).toBe(true);
  });
  it("does not allow unavailable broadcasters to be selected for playback", () => {
    expect(playableChannel("sky")).toBeUndefined();
    expect(playableChannel("nasa")).toBeUndefined();
    expect(playableChannel("bloomberg")?.id).toBe("bloomberg");
    expect(playableChannel("redbull")).toBeUndefined();
    expect(playableChannel("retrocrush")).toBeUndefined();
    expect(playableChannel("wildearth")).toBeUndefined();
  });
  it("restricts the curated catalog to American English channels", () => {
    expect(LIVE_CHANNELS.length).toBeGreaterThan(8);
    expect(LIVE_CHANNELS.every(channel => channel.country === "US" && channel.language === "English")).toBe(true);
    expect(new Set(LIVE_CHANNELS.map(channel => channel.id)).size).toBe(LIVE_CHANNELS.length);
  });
  it("searches names and publishers while respecting the category", () => {
    expect(channelsInCategory("All", "  bloomberg  ").map(channel => channel.id)).toEqual(["bloomberg"]);
    expect(channelsInCategory("Sports Highlights", "bloomberg")).toEqual([]);
    expect(channelsInCategory("All", "no-such-channel")).toEqual([]);
    expect(channelsInCategory("All", "NBCUniversal").length).toBeGreaterThanOrEqual(2);
  });
});