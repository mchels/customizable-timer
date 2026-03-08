import type {
  TimerConfiguration,
  TimerState,
  PresentationData,
  Interval,
} from "./timerState.js";
import { getUpcomingIntervals, getCurrentIntervalName } from "./timerState.js";

function formatTime(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function renderIntervalTable(
  config: TimerConfiguration,
  onConfigChange: (config: TimerConfiguration, structural: boolean) => void,
): void {
  const table = document.getElementById("interval-table");
  if (!table) return;
  table.innerHTML = "";

  const header = document.createElement("div");
  header.className = "interval-row interval-header";
  for (const label of ["Name", "Min", "Sec", ""]) {
    const span = document.createElement("span");
    span.className =
      label === "Name"
        ? "interval-input-name"
        : label === ""
          ? "interval-remove-btn-placeholder"
          : "interval-input-number";
    span.textContent = label;
    header.appendChild(span);
  }
  table.appendChild(header);

  const canRemove = config.intervals.length > 1;

  config.intervals.forEach((interval, index) => {
    const row = document.createElement("div");
    row.className = "interval-row";

    const nameInput = document.createElement("input");
    nameInput.type = "text";
    nameInput.className = "interval-input interval-input-name";
    nameInput.placeholder = `Interval ${index + 1}`;
    nameInput.value = interval.name;

    const minInput = document.createElement("input");
    minInput.type = "number";
    minInput.className = "interval-input interval-input-number";
    minInput.placeholder = "min";
    minInput.min = "0";
    minInput.value = String(interval.minutes);

    const secInput = document.createElement("input");
    secInput.type = "number";
    secInput.className = "interval-input interval-input-number";
    secInput.placeholder = "sec";
    secInput.min = "0";
    secInput.max = "59";
    secInput.value = String(interval.seconds);

    const removeBtn = document.createElement("button");
    removeBtn.className = "interval-remove-btn";
    removeBtn.textContent = "×";
    removeBtn.disabled = !canRemove;

    function buildUpdatedConfig(): TimerConfiguration {
      const intervals = config.intervals.map((iv, i) => {
        if (i !== index) return iv;
        return {
          name: nameInput.value,
          minutes: parseInt(minInput.value, 10) || 0,
          seconds: parseInt(secInput.value, 10) || 0,
        };
      });
      return { ...config, intervals };
    }

    const onInput = () => onConfigChange(buildUpdatedConfig(), false);
    nameInput.addEventListener("input", onInput);
    minInput.addEventListener("input", onInput);
    secInput.addEventListener("input", onInput);

    removeBtn.addEventListener("click", () => {
      const newIntervals = config.intervals.filter((_, i) => i !== index);
      onConfigChange({ ...config, intervals: newIntervals }, true);
    });

    row.appendChild(nameInput);
    row.appendChild(minInput);
    row.appendChild(secInput);
    row.appendChild(removeBtn);
    table.appendChild(row);
  });

  const roundsInput = document.getElementById(
    "rounds-input",
  ) as HTMLInputElement | null;
  if (roundsInput) roundsInput.value = String(config.rounds);
}

function renderUpcoming(intervals: Interval[]): void {
  const container = document.getElementById("upcoming-intervals");
  if (!container) return;
  container.innerHTML = "";

  if (intervals.length === 0) return;

  const heading = document.createElement("h3");
  heading.textContent = "Up Next";
  container.appendChild(heading);

  intervals.forEach((iv) => {
    const item = document.createElement("div");
    item.className = "timer-upcoming-item";

    const name = document.createElement("span");
    name.textContent = iv.name || "Unnamed";

    const time = document.createElement("span");
    time.textContent = formatTime(iv.minutes * 60 + iv.seconds);

    item.appendChild(name);
    item.appendChild(time);
    container.appendChild(item);
  });
}

export function renderRunningView(state: TimerState): void {
  const nameEl = document.getElementById("current-interval-name");
  const countdownEl = document.getElementById("countdown-display");
  const roundEl = document.getElementById("round-indicator");
  const pauseBtn = document.getElementById("btn-pause");
  const controlsEl = document.getElementById("timer-controls");

  if (state.status === "complete") {
    if (nameEl) {
      nameEl.textContent = "Complete!";
      nameEl.className = "timer-complete";
    }
    if (countdownEl) countdownEl.textContent = "";
    if (roundEl) roundEl.textContent = "";
    if (controlsEl) controlsEl.style.display = "none";
    const container = document.getElementById("upcoming-intervals");
    if (container) container.innerHTML = "";
    return;
  }

  if (nameEl) {
    nameEl.textContent = getCurrentIntervalName(state);
    nameEl.className = "timer-interval-name";
  }
  if (countdownEl) countdownEl.textContent = formatTime(state.remainingSeconds);
  if (roundEl) {
    roundEl.textContent =
      state.configuration.rounds > 1
        ? `Round ${state.currentRound} / ${state.configuration.rounds}`
        : "";
  }
  if (pauseBtn) {
    pauseBtn.textContent = state.status === "paused" ? "Resume" : "Pause";
  }
  if (controlsEl) controlsEl.style.display = "";

  renderUpcoming(getUpcomingIntervals(state));
}

export function renderPresentationOverlay(
  data: PresentationData,
  upcoming: Interval[] = [],
): void {
  const nameEl = document.getElementById("presentation-interval-name");
  const countdownEl = document.getElementById("presentation-countdown");
  const roundEl = document.getElementById("presentation-round");
  const content = document.querySelector(".presentation-content");

  if (nameEl) nameEl.textContent = data.intervalName;
  if (countdownEl) {
    countdownEl.textContent = data.isComplete
      ? ""
      : formatTime(data.remainingSeconds);
  }
  if (roundEl) {
    roundEl.textContent =
      data.totalRounds > 1
        ? `Round ${data.currentRound} / ${data.totalRounds}`
        : "";
  }
  if (content) {
    content.classList.toggle("presentation-paused", data.isPaused);
  }

  const upcomingEl = document.getElementById("presentation-upcoming");
  if (!upcomingEl) return;
  upcomingEl.innerHTML = "";
  if (upcoming.length === 0 && !data.isComplete) return;

  upcoming.forEach((iv) => {
    const item = document.createElement("div");
    item.className = "presentation-upcoming-item";
    item.textContent = `${iv.name || "Unnamed"} — ${formatTime(iv.minutes * 60 + iv.seconds)}`;
    upcomingEl.appendChild(item);
  });
}

export function showPresentationOverlay(): void {
  const overlay = document.getElementById("presentation-overlay");
  if (overlay) overlay.classList.add("active");
  try {
    document.documentElement.requestFullscreen?.();
  } catch {
    // Graceful fallback
  }
}

export function hidePresentationOverlay(): void {
  const overlay = document.getElementById("presentation-overlay");
  if (overlay) overlay.classList.remove("active");
  try {
    if (document.fullscreenElement) document.exitFullscreen?.();
  } catch {
    // Graceful fallback
  }
}

export function switchTab(tabName: "configure" | "running"): void {
  document.querySelectorAll(".timer-tab").forEach((btn) => {
    btn.classList.toggle(
      "active",
      (btn as HTMLElement).dataset.tab === tabName,
    );
  });
  document.querySelectorAll(".timer-tab-panel").forEach((panel) => {
    panel.classList.toggle("active", panel.id === `tab-${tabName}`);
  });
}

export function showErrors(errors: string[]): void {
  const el = document.getElementById("timer-errors");
  if (!el) return;
  el.innerHTML = "";
  errors.forEach((msg) => {
    const p = document.createElement("p");
    p.textContent = msg;
    el.appendChild(p);
  });
}

export function clearErrors(): void {
  const el = document.getElementById("timer-errors");
  if (el) el.innerHTML = "";
}

export function showWarning(message: string): void {
  const el = document.getElementById("timer-warning");
  if (!el) return;
  el.textContent = message;
  el.hidden = false;
}

export function showCopyConfirmation(): void {
  const el = document.getElementById("copy-confirmation");
  if (!el) return;
  el.textContent = "Copied!";
  el.classList.add("visible");
  setTimeout(() => {
    el.classList.remove("visible");
  }, 2000);
}
