let wakeLockSentinel: WakeLockSentinel | null = null;

export async function requestWakeLock(): Promise<void> {
  if (!("wakeLock" in navigator)) return;
  try {
    wakeLockSentinel = await (
      navigator as Navigator & {
        wakeLock: { request(type: string): Promise<WakeLockSentinel> };
      }
    ).wakeLock.request("screen");
  } catch {
    // Silently fail
  }
}

export async function releaseWakeLock(): Promise<void> {
  if (!wakeLockSentinel) return;
  try {
    await wakeLockSentinel.release();
    wakeLockSentinel = null;
  } catch {
    // Silently fail
  }
}
