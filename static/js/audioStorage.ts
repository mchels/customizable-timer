const AUDIO_PROGRESS_KEY = "audioProgress";

interface AudioProgress {
  trackId: string;
  currentTime: number;
  lastUpdated: number;
}

interface AudioProgressMap {
  [trackId: string]: AudioProgress;
}

export const saveAudioProgress = (
  trackId: string,
  currentTime: number,
): void => {
  const progressMap = loadAllProgress();
  progressMap[trackId] = {
    trackId,
    currentTime,
    lastUpdated: Date.now(),
  };
  localStorage.setItem(AUDIO_PROGRESS_KEY, JSON.stringify(progressMap));
};

export const loadAudioProgress = (trackId: string): number => {
  const progressMap = loadAllProgress();
  const progress = progressMap[trackId];
  return progress?.currentTime ?? 0;
};

const loadAllProgress = (): AudioProgressMap => {
  const stored = localStorage.getItem(AUDIO_PROGRESS_KEY);
  if (!stored) {
    return {};
  }
  try {
    return JSON.parse(stored) as AudioProgressMap;
  } catch {
    return {};
  }
};
