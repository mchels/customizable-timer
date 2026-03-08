import type { TimerConfiguration } from "./timerState.js";
import { createDefaultConfiguration } from "./timerState.js";

export interface DecodeResult {
  configuration: TimerConfiguration;
  warning: string | null;
}

function toBase64Url(str: string): string {
  const bytes = new TextEncoder().encode(str);
  const binaryStr = String.fromCharCode(...bytes);
  return btoa(binaryStr)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

function fromBase64Url(b64url: string): string {
  let b64 = b64url.replace(/-/g, "+").replace(/_/g, "/");
  while (b64.length % 4) b64 += "=";
  const binaryStr = atob(b64);
  const bytes = new Uint8Array(binaryStr.length);
  for (let i = 0; i < binaryStr.length; i++) bytes[i] = binaryStr.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

function isValidConfiguration(parsed: unknown): parsed is TimerConfiguration {
  if (
    !parsed ||
    typeof parsed !== "object" ||
    !Array.isArray((parsed as TimerConfiguration).intervals) ||
    typeof (parsed as TimerConfiguration).rounds !== "number"
  ) {
    return false;
  }
  for (const interval of (parsed as TimerConfiguration).intervals) {
    if (
      typeof interval.name !== "string" ||
      typeof interval.minutes !== "number" ||
      typeof interval.seconds !== "number"
    ) {
      return false;
    }
  }
  return true;
}

export function encodeConfiguration(config: TimerConfiguration): string {
  return toBase64Url(JSON.stringify(config));
}

export function decodeConfiguration(encoded: string): DecodeResult {
  try {
    const json = fromBase64Url(encoded);
    const parsed = JSON.parse(json);
    if (!isValidConfiguration(parsed)) {
      return {
        configuration: createDefaultConfiguration(),
        warning: "Invalid timer configuration format",
      };
    }
    return { configuration: parsed, warning: null };
  } catch {
    return {
      configuration: createDefaultConfiguration(),
      warning: "Could not decode timer configuration from URL",
    };
  }
}

const URL_PARAM = "config";

export function encodeConfigurationToUrl(
  baseUrl: string,
  config: TimerConfiguration,
): string {
  const encoded = encodeConfiguration(config);
  const url = new URL(baseUrl);
  url.searchParams.set(URL_PARAM, encoded);
  return url.toString();
}

export function decodeConfigurationFromUrl(url: string): DecodeResult {
  try {
    const parsedUrl = new URL(url);
    const param = parsedUrl.searchParams.get(URL_PARAM);
    if (!param) {
      return { configuration: createDefaultConfiguration(), warning: null };
    }
    return decodeConfiguration(param);
  } catch {
    return {
      configuration: createDefaultConfiguration(),
      warning: "Invalid URL format",
    };
  }
}
