import { initThemeToggle } from "./theme.js";
import {
  mp3Links,
  getMp3Url,
  getMp3Title,
  type Mp3Links,
} from "./mp3LinksData.js";
import { loadAudioProgress } from "./audioStorage.js";

const ASSUMED_DURATION = 3600;

const renderAudioList = (audioLinks: Mp3Links): void => {
  const listElement = document.getElementById("audio-list");
  if (!listElement) return;

  const entries = Object.entries(audioLinks);

  if (entries.length === 0) {
    listElement.innerHTML =
      '<p class="no-tracks">No audio tracks available</p>';
    return;
  }

  listElement.innerHTML = "";

  entries.forEach(([id, entry]) => {
    const url = getMp3Url(entry);
    if (!url) return;

    const card = document.createElement("div");
    card.className = "audio-card";

    const title = document.createElement("h3");
    title.textContent = getMp3Title(id, entry);
    card.appendChild(title);

    const progress = loadAudioProgress(id);
    const progressPercent =
      progress > 0 ? Math.round((progress / ASSUMED_DURATION) * 100) : 0;

    if (progressPercent > 0 && progressPercent < 100) {
      const progressBar = document.createElement("div");
      progressBar.className = "progress-bar";

      const progressFill = document.createElement("div");
      progressFill.className = "progress-fill";
      progressFill.style.width = `${progressPercent}%`;

      const progressText = document.createElement("span");
      progressText.className = "progress-text";
      progressText.textContent = `${progressPercent}% complete`;

      progressBar.appendChild(progressFill);
      progressBar.appendChild(progressText);
      card.appendChild(progressBar);
    }

    const link = document.createElement("a");
    link.href = `player.html?id=${encodeURIComponent(id)}`;
    link.className = "btn btn-primary";
    link.textContent = "Play";

    card.appendChild(link);
    listElement.appendChild(card);
  });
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

const initAudioList = (): void => {
  try {
    const allMp3Links = loadMp3Links();
    renderAudioList(allMp3Links);
  } catch (error) {
    const listElement = document.getElementById("audio-list");
    if (listElement) {
      listElement.innerHTML =
        '<p class="error">Failed to load audio tracks</p>';
    }
    console.error("Error loading audio links:", error);
  }
};

initThemeToggle();
initAudioList();
