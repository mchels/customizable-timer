import { World, setWorldConstructor } from "@cucumber/cucumber";
import type {
  TimerConfiguration,
  TimerState,
} from "../../static/js/timerState";

export class TimerWorld extends World {
  configuration: TimerConfiguration | null = null;
  timerState: TimerState | null = null;
  error: string | null = null;
  audioPlayed = false;
  completionPlayed = false;
  clipboardContent: string | null = null;
  generatedUrl: string | null = null;
  warning: string | null = null;
  confirmationShown = false;
  previousRemainingSeconds: number | null = null;
  previousIntervalIndex: number | null = null;
  fullscreenApiSupported = true;
}

setWorldConstructor(TimerWorld);
