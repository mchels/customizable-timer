import type { TimerState, TimerConfiguration } from "./timerState.js";
import {
  createInitialTimerState,
  validateConfiguration,
  addInterval,
  tick,
  pauseTimer,
  resumeTimer,
  skipInterval,
  restartInterval,
  stopTimer,
  enablePresentation,
  exitPresentation,
  getPresentationData,
  getUpcomingIntervals,
} from "./timerState.js";
import { encodeConfigurationToUrl } from "./timerStorage.js";
import type { TimerAudio } from "./timerAudio.js";
import {
  renderIntervalTable,
  renderRunningView,
  renderPresentationOverlay,
  showPresentationOverlay,
  hidePresentationOverlay,
  switchTab,
  showErrors,
  clearErrors,
  showCopyConfirmation,
} from "./timerUI.js";
import { requestWakeLock, releaseWakeLock } from "./timerWakeLock.js";

let currentState: TimerState | null = null;
let currentConfig: TimerConfiguration;
let tickIntervalId: number | null = null;
let audio: TimerAudio;

function updatePresentation() {
  if (!currentState || !currentState.presentationMode) return;
  renderPresentationOverlay(
    getPresentationData(currentState),
    getUpcomingIntervals(currentState),
  );
}

function startTickLoop() {
  if (tickIntervalId !== null) clearInterval(tickIntervalId);
  tickIntervalId = window.setInterval(handleTick, 1000);
}

function stopTickLoop() {
  if (tickIntervalId !== null) {
    clearInterval(tickIntervalId);
    tickIntervalId = null;
  }
}

function handleConfigChange(
  newConfig: TimerConfiguration,
  structural: boolean,
) {
  currentConfig = newConfig;
  if (structural) {
    renderIntervalTable(currentConfig, handleConfigChange);
  }
}

function handleStart() {
  const errors = validateConfiguration(currentConfig);
  if (errors.length > 0) {
    showErrors(errors);
    return;
  }
  clearErrors();
  audio.unlock();
  currentState = createInitialTimerState(currentConfig);
  requestWakeLock();
  switchTab("running");
  renderRunningView(currentState);
  startTickLoop();
}

function handleTick() {
  if (!currentState || currentState.status !== "running") return;
  const result = tick(currentState);
  currentState = result.state;

  if (result.event === "intervalComplete") {
    audio.playBeep();
  } else if (result.event === "timerComplete") {
    audio.playCompletionBeep();
    stopTickLoop();
    releaseWakeLock();
  }

  renderRunningView(currentState);
  updatePresentation();
}

function handlePause() {
  if (!currentState) return;
  if (currentState.status === "running") {
    currentState = pauseTimer(currentState);
    stopTickLoop();
  } else if (currentState.status === "paused") {
    currentState = resumeTimer(currentState);
    startTickLoop();
  }
  renderRunningView(currentState);
  updatePresentation();
}

function handleSkip() {
  if (!currentState) return;
  currentState = skipInterval(currentState);
  renderRunningView(currentState);
  if (currentState.status === "complete") {
    audio.playCompletionBeep();
    stopTickLoop();
    releaseWakeLock();
  }
  updatePresentation();
}

function handleRestart() {
  if (!currentState) return;
  currentState = restartInterval(currentState);
  renderRunningView(currentState);
  updatePresentation();
}

function handleStop() {
  if (!currentState) return;
  const confirmed = window.confirm("Stop the timer and return to configure?");
  currentState = stopTimer(currentState, confirmed);
  if (confirmed) {
    stopTickLoop();
    releaseWakeLock();
    hidePresentationOverlay();
    switchTab("configure");
  }
}

function handlePresentation() {
  if (!currentState) return;
  currentState = enablePresentation(currentState);
  renderPresentationOverlay(
    getPresentationData(currentState),
    getUpcomingIntervals(currentState),
  );
  showPresentationOverlay();
}

function handleExitPresentation() {
  if (!currentState) return;
  currentState = exitPresentation(currentState);
  hidePresentationOverlay();
}

function handleKeyDown(e: KeyboardEvent) {
  if (e.key === "Escape" && currentState?.presentationMode) {
    handleExitPresentation();
  }
}

function handleAddInterval() {
  currentConfig = addInterval(currentConfig);
  renderIntervalTable(currentConfig, handleConfigChange);
  const inputs = document.querySelectorAll<HTMLInputElement>(
    "input.interval-input-name",
  );
  inputs[inputs.length - 1]?.focus();
}

function handleRoundsChange() {
  const input = document.getElementById("rounds-input") as HTMLInputElement;
  const val = parseInt(input.value, 10);
  currentConfig = { ...currentConfig, rounds: val > 0 ? val : 1 };
}

function handleCopyLink() {
  const errors = validateConfiguration(currentConfig);
  if (errors.length > 0) {
    showErrors(errors);
    return;
  }
  clearErrors();
  const url = encodeConfigurationToUrl(
    window.location.origin + window.location.pathname,
    currentConfig,
  );
  navigator.clipboard.writeText(url).then(() => showCopyConfirmation());
}

export function initTimerControls(
  initialConfig: TimerConfiguration,
  timerAudio: TimerAudio,
) {
  currentConfig = initialConfig;
  audio = timerAudio;

  renderIntervalTable(currentConfig, handleConfigChange);

  document
    .getElementById("start-timer")
    ?.addEventListener("click", handleStart);
  document.getElementById("btn-pause")?.addEventListener("click", handlePause);
  document.getElementById("btn-skip")?.addEventListener("click", handleSkip);
  document
    .getElementById("btn-restart")
    ?.addEventListener("click", handleRestart);
  document.getElementById("btn-stop")?.addEventListener("click", handleStop);
  document
    .getElementById("btn-presentation")
    ?.addEventListener("click", handlePresentation);
  document
    .getElementById("presentation-exit")
    ?.addEventListener("click", handleExitPresentation);
  document.addEventListener("keydown", handleKeyDown);
  document
    .getElementById("add-interval")
    ?.addEventListener("click", handleAddInterval);
  document
    .getElementById("rounds-input")
    ?.addEventListener("input", handleRoundsChange);
  document
    .getElementById("copy-link")
    ?.addEventListener("click", handleCopyLink);

  document.querySelectorAll(".timer-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      const tab = (btn as HTMLElement).dataset.tab as "configure" | "running";
      switchTab(tab);
    });
  });
}
