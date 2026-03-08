import { Before } from "@cucumber/cucumber";
import type { TimerWorld } from "./world";

Before(function (this: TimerWorld) {
  this.configuration = null;
  this.timerState = null;
  this.error = null;
  this.audioPlayed = false;
  this.completionPlayed = false;
  this.clipboardContent = null;
  this.generatedUrl = null;
  this.warning = null;
  this.confirmationShown = false;
  this.previousRemainingSeconds = null;
  this.fullscreenApiSupported = true;
});
