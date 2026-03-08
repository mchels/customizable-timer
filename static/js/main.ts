import { initNavigation } from "./navigation.js";
import { initThemeToggle } from "./theme.js";
import { type Mp3Links, getMp3Url, getMp3Title } from "./mp3LinksData.js";

const validateAndParseJson = (jsonText: string): Mp3Links | null => {
  try {
    const parsed = JSON.parse(jsonText);

    if (
      typeof parsed !== "object" ||
      parsed === null ||
      Array.isArray(parsed)
    ) {
      throw new Error("JSON must be an object");
    }

    return parsed as Mp3Links;
  } catch (error) {
    return null;
  }
};

const generatePlayerLinks = (mp3Links: Mp3Links): void => {
  const linksList = document.getElementById("links-list");
  const generatedSection = document.getElementById("generated-links");

  if (!linksList || !generatedSection) return;

  linksList.innerHTML = "";
  const entries = Object.entries(mp3Links);

  if (entries.length === 0) {
    linksList.innerHTML =
      '<p class="no-tracks">No audio tracks found in JSON</p>';
    generatedSection.style.display = "block";
    return;
  }

  localStorage.setItem("userMp3Links", JSON.stringify(mp3Links));

  entries.forEach(([id, entry]) => {
    const url = getMp3Url(entry);
    if (!url) return;

    const card = document.createElement("div");
    card.className = "audio-card";

    const title = document.createElement("h3");
    title.textContent = getMp3Title(id, entry);
    card.appendChild(title);

    const playerUrl = `${window.location.origin}${window.location.pathname.replace(/\/[^/]*$/, "/player.html")}?id=${encodeURIComponent(id)}`;

    const linkInput = document.createElement("input");
    linkInput.type = "text";
    linkInput.value = playerUrl;
    linkInput.readOnly = true;
    linkInput.className = "player-link-input";
    linkInput.addEventListener("click", () => {
      linkInput.select();
      navigator.clipboard.writeText(playerUrl);
    });

    const link = document.createElement("a");
    link.href = `player.html?id=${encodeURIComponent(id)}`;
    link.className = "btn btn-primary";
    link.textContent = "Open Player";
    link.style.marginTop = "0.5rem";

    card.appendChild(linkInput);
    card.appendChild(link);
    linksList.appendChild(card);
  });

  generatedSection.style.display = "block";
};

const initJsonInput = (): void => {
  const generateButton = document.getElementById("generate-links");
  const jsonInput = document.getElementById(
    "json-input",
  ) as HTMLTextAreaElement;
  const errorMessage = document.getElementById("error-message");

  if (!generateButton || !jsonInput || !errorMessage) return;

  generateButton.addEventListener("click", () => {
    const jsonText = jsonInput.value.trim();

    if (!jsonText) {
      errorMessage.textContent = "Please paste JSON data";
      errorMessage.style.display = "block";
      return;
    }

    const mp3Links = validateAndParseJson(jsonText);

    if (!mp3Links) {
      errorMessage.textContent =
        "Invalid JSON format. Please check your input.";
      errorMessage.style.display = "block";
      return;
    }

    errorMessage.style.display = "none";
    generatePlayerLinks(mp3Links);
  });
};

const init = (): void => {
  initNavigation();
  initThemeToggle();
  initJsonInput();
};

document.addEventListener("DOMContentLoaded", init);
