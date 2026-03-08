# Timer Feature: TDD Red/Green Implementation Plan

## Context

The timer feature needs implementation following strict TDD (red/green/refactor). The existing `timer-plan.md` writes all code first, then tests last — violating TDD. This plan inverts that: for each feature area, write failing tests first (RED), then implement minimal code to pass (GREEN), then refactor.

5 feature files already exist with 43 scenarios (46 test runs counting Scenario Outline expansion). No implementation code or Cucumber infrastructure exists yet.

## Key Architectural Decision: Testing Strategy

Follow the **test pyramid** (see `CUCUMBER_AGENT_INSTRUCTIONS.md` Section 11):

- **Unit tests (Vitest)**: Base of pyramid. Test pure functions (state transitions, validation, encode/decode). Written first in each TDD cycle.
- **Cucumber step definitions**: Middle layer. Primarily test the **domain model directly** (imported TS functions) for speed and reliability. However, **some steps may use browser-level verification** (via Playwright in World) for scenarios where UI rendering is intrinsic to the behavior (e.g., presentation mode display, fullscreen fallback). The Gherkin stays domain-focused either way.
- **Playwright E2E tests**: Top of pyramid. Thin layer verifying critical user journeys end-to-end in a real browser.

The Cucumber World holds:

- Domain state (`TimerState`, `TimerConfiguration`) for domain-level steps
- Optionally a Playwright `Page` (lazy-initialized) for steps that need browser verification
- Flags for side effects (audio played, clipboard copied, errors shown)

**Guideline**: Default to domain-level testing in steps. Use browser testing only when the scenario genuinely requires it (e.g., "the timer should display in fullscreen", "the timer should display in a large modal overlay"). Keep step definitions thin — delegate to World helpers or application code.

## Phase 0: Infrastructure Bootstrap

**Goal**: Cucumber can run and report undefined steps. No business logic.

**Important**: Running in Docker — cannot install packages directly. Ask the user to run `npm install` after updating `package.json`.

**Create:**

- `cucumber.js` — config per `CUCUMBER_AGENT_INSTRUCTIONS.md` Section 8 (paths, require, ts-node)
- `features/support/world.ts` — Custom World class (see Section 5) holding: `configuration`, `timerState`, `error`, `audioPlayed`, `completionPlayed`, `clipboardContent`, optional lazy Playwright `page`
- `features/support/hooks.ts` — `Before`: reset world state; `After`: cleanup (close page if opened)
- `static/timer.html` — Minimal shell (header/nav from index.html pattern, empty main, footer, script tag)
- `static/js/timerState.ts` — Interfaces only: `Interval`, `TimerConfiguration`, `TimerState`, `TimerStatus`
- `static/css/timer.css` — Empty placeholder

**Modify:**

- `package.json` — Add `@cucumber/cucumber`, `ts-node`, `pako`, `@types/pako`; add `test:cucumber` script
- `index.html`, `audio.html`, `player.html` — Add Timer nav link

**Verify**: `npm run test:cucumber` reports undefined steps. `npm run test` still passes.

**Commit**: `feat: bootstrap cucumber infrastructure and timer page shell`

---

## Phase 1: Timer Configuration (8 scenarios)

**Feature file**: `features/timer-configuration.feature`

### RED — Write failing tests

**`features/step-definitions/timer-configuration-steps.ts`** — Steps for:

- `the timer configuration page is loaded` → create default config
- `there should be {int} empty intervals` → assert length + empty values
- `the timer should not be startable` → assert `validateConfiguration()` returns errors
- `a new interval is added` → call `addInterval()`
- `the second interval is removed` → call `removeInterval(config, 1)`
- `the following intervals are configured:` (DataTable) → parse + set intervals
- `rounds are set to {int}` → set config.rounds
- `the timer should be startable` → assert no validation errors
- `the error {string} should be shown` → assert error message
- `the timer should not start` / `the timer should start successfully` → assert state

**`tests/unit/timerState.test.ts`** — Unit tests for:

- `createDefaultConfiguration()` → 3 empty intervals, 1 round
- `addInterval()`, `removeInterval()` → immutable operations
- `validateConfiguration()` → error cases (zero duration, no intervals, valid)
- `totalDurationSeconds()` → minutes\*60 + seconds

### GREEN — Implement

**`static/js/timerState.ts`** — Add pure functions: `createDefaultConfiguration`, `addInterval`, `removeInterval`, `validateConfiguration`, `totalDurationSeconds`, `createInitialTimerState`

**Commit**: `feat: implement timer configuration with TDD (8 scenarios green)`

---

## Phase 2: URL Sharing (6 scenarios)

**Feature file**: `features/timer-url-sharing.feature`

### RED — Write failing tests

**`features/step-definitions/timer-url-sharing-steps.ts`** — Steps for:

- `a shareable link is generated` → call `encodeConfigurationToUrl()`
- `the URL should contain encoded timer data` → assert `?data=` param
- `a URL contains encoded timer data for:` (DataTable) → encode given config
- `the page loads with that URL` → call `decodeConfigurationFromUrl()`
- `interval {int} should be {string} with {int} minutes and {int} seconds` → assert decoded values
- `a URL contains invalid encoded data` / `the page loads without URL parameters` → error paths
- `the URL should be less than {int} characters` → assert length

**`tests/unit/timerStorage.test.ts`** — Unit tests for:

- `encodeConfiguration()` / `decodeConfiguration()` round-trip
- Special characters survive encoding
- Invalid input returns null
- 10-interval config < 2000 chars

### GREEN — Implement

**`static/js/timerStorage.ts`** — Pure functions: `encodeConfiguration`, `decodeConfiguration`, `encodeConfigurationToUrl`, `decodeConfigurationFromUrl` (JSON → pako gzip → base64)

**Commit**: `feat: implement URL sharing with TDD (6 scenarios green)`

---

## Phase 3: Timer Execution (9 scenarios)

**Feature file**: `features/timer-execution.feature`

### RED — Write failing tests

**`features/step-definitions/timer-execution-steps.ts`** — Steps for:

- `the timer is started` → call `startTimer()`
- `the timer should be running` → assert status
- `the timer should show round {int} of {int}` → assert currentRound
- `the current interval should be {string}` → assert interval name
- `the remaining time should be {int} seconds` → assert remainingSeconds
- `{int} second(s) pass(es)` → call `tick()` N times
- `the interval completes` → tick to zero + `advanceInterval()`
- `a beep sound should play` / `a completion beep should play` → assert audio flags
- `all intervals in round {int} complete` → tick through full round
- `the timer should be complete` → assert status
- `the upcoming intervals should be visible` → call `getUpcomingIntervals()`

**`tests/unit/timerState.test.ts`** (extend) — Unit tests for: `startTimer`, `tick`, `advanceInterval`, `getUpcomingIntervals`, `getCurrentIntervalName`

### GREEN — Implement

**`static/js/timerState.ts`** — Add: `startTimer`, `tick` (returns state + event signal), `advanceInterval`, `getUpcomingIntervals`, `getCurrentIntervalName`

**Commit**: `feat: implement timer execution with TDD (9 scenarios green)`

---

## Phase 4: Timer Controls (10 scenarios)

**Feature file**: `features/timer-controls.feature`

### RED — Write failing tests

**`features/step-definitions/timer-controls-steps.ts`** — Steps for:

- `the timer shows {string} with {int} seconds remaining` → set specific state
- `the timer is paused` / `the timer is resumed` → call pause/resume
- `the countdown should stop` / `the countdown should continue` → assert status
- `the remaining time should stay at {int} seconds` → assert unchanged
- `the current interval is skipped` → call `skipInterval()`
- `the current interval is restarted` → call `restartInterval()`
- `the timer is stopped with confirmation` → call `stopTimer(confirmed=true)`
- `the timer stop is cancelled` → call `stopTimer(confirmed=false)`
- `the timer should return to configuration` → assert idle
- `the timer should remain paused` → assert paused status persists after skip/restart

**`tests/unit/timerState.test.ts`** (extend) — Unit tests for: `pauseTimer`, `resumeTimer`, `skipInterval`, `restartInterval`, `stopTimer`

### GREEN — Implement

**`static/js/timerState.ts`** — Add: `pauseTimer`, `resumeTimer`, `skipInterval`, `restartInterval`, `stopTimer`

**Commit**: `feat: implement timer controls with TDD (10 scenarios green)`

---

## Phase 5: Presentation Mode (10 scenarios)

**Feature file**: `features/timer-presentation.feature`

**Note**: This feature is the best candidate for mixing domain + browser testing in steps. Scenarios about state (enable/exit, availability, timer continuation) use domain-level testing. Scenarios about display ("displayed prominently", "large modal overlay", "dark background") can use browser verification via Playwright in the World to check the actual rendered output.

### RED — Write failing tests

**`features/step-definitions/timer-presentation-steps.ts`** — Steps for:

- `presentation mode is enabled` / `exited` → call enable/exit (domain)
- `the timer should display in fullscreen` → assert presentationMode flag (domain); optionally verify DOM
- `the interval name should be displayed prominently` → browser check: verify large font rendering
- `the display should show {string}` → assert presentation data (domain)
- `the display should show round {int} of {int}` → assert presentation round (domain)
- `presentation mode should not be available` → assert `canEnablePresentation()` returns false (domain)
- `the Fullscreen API is not supported` → set world flag
- `the timer should display in a large modal overlay` → browser check: verify overlay rendering (fallback)
- `the background should be dark` → browser check: verify CSS

**`tests/unit/timerState.test.ts`** (extend) — Unit tests for: `enablePresentation`, `exitPresentation`, `canEnablePresentation`, `getPresentationData`

### GREEN — Implement

**`static/js/timerState.ts`** — Add `presentationMode` to state, add: `enablePresentation`, `exitPresentation`, `canEnablePresentation`, `getPresentationData`

For browser-verified steps: implement presentation UI in `timerUI.ts` alongside domain logic (pulled forward from Phase 6 as needed).

**Commit**: `feat: implement presentation mode with TDD (10 scenarios green)`

---

## Phase 6: UI Wiring & E2E Tests

**Goal**: Connect domain logic to browser UI. Feature files don't test UI, so this phase uses Playwright E2E.

### RED — Write Playwright E2E tests

**`tests/playwright/timer.spec.ts`** — Tests for: page loads, nav active, interval table CRUD, start/pause/resume/skip/restart/stop, Copy Link, URL loading, presentation overlay, countdown display, completion message, dark mode, responsive layout

### GREEN — Implement UI

| File                         | Purpose                                                                                             |
| ---------------------------- | --------------------------------------------------------------------------------------------------- |
| `static/timer.html`          | Full page: tabs (Configure/Running), interval table, control buttons, presentation overlay          |
| `static/js/timerUI.ts`       | DOM rendering: `renderIntervalTable`, `renderRunningView`, `renderPresentationOverlay`, `switchTab` |
| `static/js/timerControls.ts` | Event handlers: wire buttons to domain functions, manage `setInterval` tick loop                    |
| `static/js/timerAudio.ts`    | Hybrid audio: HTML Audio (primary) + Web Audio API (fallback), beep WAV data URL                    |
| `static/js/timerWakeLock.ts` | Wake Lock API with feature detection, graceful fallback                                             |
| `static/js/timer.ts`         | Main orchestration: init, URL decode, event wiring, state management                                |
| `static/css/timer.css`       | Tabs, table, running view, presentation overlay, responsive styles                                  |

**Commit**: `feat: implement timer UI with E2E tests`

---

## Phase 7: Polish

- Verify all 43 Cucumber scenarios pass
- Verify all Vitest unit tests pass
- Verify all Playwright E2E tests pass
- Update Makefile with `test-cucumber` target
- Final `make test` all green

**Commit**: `feat: finalize timer feature with full test coverage`

---

## Step Definition Reuse Strategy

Steps are organized by domain concept (not by feature file) to avoid duplication:

| File                           | Shared Steps                                 | Used By                           |
| ------------------------------ | -------------------------------------------- | --------------------------------- |
| `timer-configuration-steps.ts` | intervals configured, rounds set, validation | all 5 features                    |
| `timer-execution-steps.ts`     | timer running, ticking, interval progression | execution, controls, presentation |
| `timer-controls-steps.ts`      | pause, resume, skip, restart, stop           | controls, presentation            |
| `timer-presentation-steps.ts`  | presentation mode enable/exit/display        | presentation                      |
| `timer-url-sharing-steps.ts`   | URL encode/decode                            | url-sharing                       |

## Verification

```bash
npm run test              # Vitest unit tests (~43 tests)
npm run test:cucumber     # Cucumber BDD (43 scenarios / 46 runs)
npx playwright test       # E2E browser tests (~15 tests)
```
