import { describe, it, expect } from "vitest";
import {
  encodeConfiguration,
  decodeConfiguration,
  encodeConfigurationToUrl,
  decodeConfigurationFromUrl,
} from "../../static/js/timerStorage";
import type { TimerConfiguration } from "../../static/js/timerState";

describe("encodeConfiguration / decodeConfiguration", () => {
  it("round-trips a simple configuration", () => {
    const config: TimerConfiguration = {
      intervals: [
        { name: "Work", minutes: 1, seconds: 30 },
        { name: "Rest", minutes: 0, seconds: 30 },
      ],
      rounds: 3,
    };
    const encoded = encodeConfiguration(config);
    const result = decodeConfiguration(encoded);
    expect(result.warning).toBeNull();
    expect(result.configuration).toEqual(config);
  });

  it("handles special characters in interval names", () => {
    const config: TimerConfiguration = {
      intervals: [{ name: "Rest & Recover (90s)", minutes: 1, seconds: 30 }],
      rounds: 1,
    };
    const encoded = encodeConfiguration(config);
    const result = decodeConfiguration(encoded);
    expect(result.warning).toBeNull();
    expect(result.configuration.intervals[0].name).toBe("Rest & Recover (90s)");
  });

  it("returns default config and warning for invalid base64", () => {
    const result = decodeConfiguration("!!!invalid!!!");
    expect(result.warning).toBeTruthy();
    expect(result.configuration.intervals).toHaveLength(3);
    expect(result.configuration.rounds).toBe(1);
  });

  it("returns default config and warning for valid base64 but invalid JSON", () => {
    const encoded = btoa("not json at all")
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "");
    const result = decodeConfiguration(encoded);
    expect(result.warning).toBeTruthy();
    expect(result.configuration.intervals).toHaveLength(3);
  });

  it("returns default config and warning for JSON missing required fields", () => {
    const encoded = btoa(JSON.stringify({ foo: "bar" }))
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "");
    const result = decodeConfiguration(encoded);
    expect(result.warning).toBeTruthy();
  });

  it("returns default config and warning for invalid interval structure", () => {
    const encoded = btoa(
      JSON.stringify({
        intervals: [{ name: 123, minutes: "bad", seconds: null }],
        rounds: 1,
      }),
    )
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "");
    const result = decodeConfiguration(encoded);
    expect(result.warning).toBeTruthy();
  });

  it("produces URL-safe base64 (no +, /, or = characters)", () => {
    const config: TimerConfiguration = {
      intervals: [{ name: "Test>>>", minutes: 0, seconds: 1 }],
      rounds: 1,
    };
    const encoded = encodeConfiguration(config);
    expect(encoded).not.toMatch(/[+/=]/);
  });

  it("encodes 10 intervals to under 2000 characters", () => {
    const intervals = Array.from({ length: 10 }, (_, i) => ({
      name: `Interval ${i + 1} Exercise`,
      minutes: Math.floor(i / 2),
      seconds: (i + 1) * 5,
    }));
    const config: TimerConfiguration = { intervals, rounds: 5 };
    const encoded = encodeConfiguration(config);
    expect(encoded.length).toBeLessThan(1900);
  });
});

describe("encodeConfigurationToUrl / decodeConfigurationFromUrl", () => {
  const baseUrl = "https://example.com/timer.html";

  it("round-trips through URL encoding", () => {
    const config: TimerConfiguration = {
      intervals: [
        { name: "Work", minutes: 5, seconds: 0 },
        { name: "Rest", minutes: 1, seconds: 0 },
      ],
      rounds: 4,
    };
    const url = encodeConfigurationToUrl(baseUrl, config);
    const result = decodeConfigurationFromUrl(url);
    expect(result.warning).toBeNull();
    expect(result.configuration).toEqual(config);
  });

  it("includes config parameter in URL", () => {
    const config: TimerConfiguration = {
      intervals: [{ name: "A", minutes: 0, seconds: 10 }],
      rounds: 1,
    };
    const url = encodeConfigurationToUrl(baseUrl, config);
    expect(url).toContain("config=");
  });

  it("returns default config when URL has no parameters", () => {
    const result = decodeConfigurationFromUrl(baseUrl);
    expect(result.warning).toBeNull();
    expect(result.configuration.intervals).toHaveLength(3);
    expect(result.configuration.rounds).toBe(1);
  });

  it("generates URL under 2000 characters for 10 intervals", () => {
    const intervals = Array.from({ length: 10 }, (_, i) => ({
      name: `Interval ${i + 1} Exercise`,
      minutes: Math.floor(i / 2),
      seconds: (i + 1) * 5,
    }));
    const config: TimerConfiguration = { intervals, rounds: 5 };
    const url = encodeConfigurationToUrl(baseUrl, config);
    expect(url.length).toBeLessThan(2000);
  });
});
