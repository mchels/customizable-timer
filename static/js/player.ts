import { initThemeToggle } from "./theme.js";
import { saveAudioProgress, loadAudioProgress } from "./audioStorage.js";
import { translateKalturaUrl } from "./urlTranslator.js";
import {
  mp3Links,
  getMp3Url,
  getMp3Title,
  getMp3Description,
  type Mp3Links,
} from "./mp3LinksData.js";

const PROGRESS_SAVE_INTERVAL = 1000;

const getTrackIdFromUrl = (): string | null => {
  const params = new URLSearchParams(window.location.search);
  return params.get("id");
};

const loadMp3Links = (): Mp3Links => {
  const userLinksJson = localStorage.getItem("userMp3Links");
  if (userLinksJson) {
    try {
      return JSON.parse(userLinksJson) as Mp3Links;
    } catch (error) {
      console.error("Failed to parse user mp3 links:", error);
    }
  }
  return {};
};

const initPlayer = (): void => {
  const trackId = getTrackIdFromUrl();

  if (!trackId) {
    showError("No track ID specified");
    return;
  }

  try {
    const allMp3Links = loadMp3Links();
    const entry = allMp3Links[trackId];

    if (!entry) {
      showError("Track not found");
      return;
    }

    const url = getMp3Url(entry);
    if (!url) {
      showError("Track not found");
      return;
    }

    setupPlayer(trackId, entry, url);
    setupNavigation(trackId);
  } catch (error) {
    showError("Failed to load track");
    console.error("Error loading track:", error);
  }
};

const setupPlayer = (
  trackId: string,
  entry: string | { url: string; title?: string; description?: string },
  url: string,
): void => {
  const player = document.getElementById(
    "audio-player",
  ) as HTMLAudioElement | null;
  const titleElement = document.getElementById("track-title");
  const trackIdElement = document.getElementById("track-id");

  if (!player) return;

  const translatedUrl = translateKalturaUrl(url);
  player.src = translatedUrl;

  if (titleElement) {
    titleElement.style.display = "none";
  }

  const descriptionElement = document.getElementById("track-description");
  if (descriptionElement) {
    const description = getMp3Description(entry);
    const title = getMp3Title(trackId, entry);

    descriptionElement.innerHTML = "";

    const titleStrong = document.createElement("strong");
    titleStrong.textContent = title;
    descriptionElement.appendChild(titleStrong);

    if (description) {
      const descText = document.createTextNode(": " + description);
      descriptionElement.appendChild(descText);
    }

    descriptionElement.style.display = "block";
    descriptionElement.style.whiteSpace = "pre-wrap";
  }

  if (trackIdElement) {
    trackIdElement.textContent = `ID: ${trackId}`;
    trackIdElement.style.display = "block";
  }

  const savedProgress = loadAudioProgress(trackId);

  player.addEventListener("loadedmetadata", () => {
    if (savedProgress > 0 && savedProgress < player.duration) {
      player.currentTime = savedProgress;
    }
  });

  let lastSavedTime = 0;
  player.addEventListener("timeupdate", () => {
    const currentTime = player.currentTime;
    if (
      Math.abs(currentTime - lastSavedTime) >=
      PROGRESS_SAVE_INTERVAL / 1000
    ) {
      saveAudioProgress(trackId, currentTime);
      lastSavedTime = currentTime;
    }
  });

  player.addEventListener("pause", () => {
    saveAudioProgress(trackId, player.currentTime);
  });

  player.addEventListener("ended", () => {
    saveAudioProgress(trackId, 0);
  });

  setupMediaSession(trackId, entry, player);
};

const setupMediaSession = (
  trackId: string,
  entry: string | { url: string; title?: string; description?: string },
  player: HTMLAudioElement,
): void => {
  if (!("mediaSession" in navigator)) {
    return;
  }

  const title = getMp3Title(trackId, entry);
  const description = getMp3Description(entry);

  navigator.mediaSession.metadata = new MediaMetadata({
    title: title,
    artist: description || "Audio Player",
    album: "Audio Library",
  });

  navigator.mediaSession.setActionHandler("play", () => {
    player.play();
  });

  navigator.mediaSession.setActionHandler("pause", () => {
    player.pause();
  });

  navigator.mediaSession.setActionHandler("seekbackward", () => {
    player.currentTime = Math.max(0, player.currentTime - 10);
  });

  navigator.mediaSession.setActionHandler("seekforward", () => {
    player.currentTime = Math.min(player.duration, player.currentTime + 10);
  });

  navigator.mediaSession.setActionHandler("seekto", (details) => {
    if (details.seekTime !== undefined) {
      player.currentTime = details.seekTime;
    }
  });

  player.addEventListener("play", () => {
    navigator.mediaSession.playbackState = "playing";
  });

  player.addEventListener("pause", () => {
    navigator.mediaSession.playbackState = "paused";
  });
};

const setupNavigation = (trackId: string): void => {
  const allMp3Links = loadMp3Links();
  const trackIds = Object.keys(allMp3Links);
  const currentIndex = trackIds.indexOf(trackId);

  const prevButton = document.getElementById(
    "prev-track",
  ) as HTMLButtonElement | null;
  const nextButton = document.getElementById(
    "next-track",
  ) as HTMLButtonElement | null;

  if (!prevButton || !nextButton) return;

  if (currentIndex > 0) {
    prevButton.disabled = false;
    prevButton.addEventListener("click", () => {
      const prevTrackId = trackIds[currentIndex - 1];
      window.location.href = `player.html?id=${encodeURIComponent(prevTrackId)}`;
    });
  }

  if (currentIndex < trackIds.length - 1) {
    nextButton.disabled = false;
    nextButton.addEventListener("click", () => {
      const nextTrackId = trackIds[currentIndex + 1];
      window.location.href = `player.html?id=${encodeURIComponent(nextTrackId)}`;
    });
  }
};

const showError = (message: string): void => {
  const container = document.querySelector(".player-container");
  if (container) {
    container.innerHTML = `<p class="error">${message}</p>`;
  }
};

initThemeToggle();
initPlayer();
