export interface Mp3LinkEntry {
  url: string;
  title?: string;
  description?: string;
}

export interface Mp3Links {
  [key: string]: string | Mp3LinkEntry;
}

export function getMp3Url(entry: string | Mp3LinkEntry): string {
  if (typeof entry === "string") {
    return entry;
  }
  return entry.url;
}

export function getMp3Title(key: string, entry: string | Mp3LinkEntry): string {
  if (typeof entry === "string") {
    return `Track ${key.slice(0, 8)}`;
  }
  return entry.title || `Track ${key.slice(0, 8)}`;
}

export function getMp3Description(entry: string | Mp3LinkEntry): string | null {
  if (typeof entry === "string") {
    return null;
  }
  return entry.description || null;
}

export const mp3Links: Mp3Links = {};
