import { initThemeToggle } from "./theme.js";
import { initNavigation } from "./navigation.js";
import { decodeConfigurationFromUrl } from "./timerStorage.js";
import { createTimerAudio } from "./timerAudio.js";
import { initTimerControls } from "./timerControls.js";
import { showWarning } from "./timerUI.js";

initThemeToggle();
initNavigation();

const audio = createTimerAudio();
const result = decodeConfigurationFromUrl(window.location.href);
initTimerControls(result.configuration, audio);
if (result.warning) showWarning(result.warning);
