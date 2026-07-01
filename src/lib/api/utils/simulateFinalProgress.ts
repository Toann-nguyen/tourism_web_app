export function simulateFinalProgressFromCurrent(
  currentProgress: number,
  setProgress: (val: number) => void,
  onComplete: () => void,
  options?: {
    stepDelayMs?: number;
    holdAt100Ms?: number;
  },
) {
  const { stepDelayMs, holdAt100Ms } = {
    stepDelayMs: options?.stepDelayMs ?? Math.floor(500 + Math.random() * 1000),
    holdAt100Ms: options?.holdAt100Ms ?? 1000,
  };

  const current = Math.min(Math.max(currentProgress, 0), 99);

  const intermediate = Math.floor(current + Math.random() * (99 - current));

  setProgress(intermediate);

  setTimeout(() => {
    setProgress(100);

    setTimeout(() => {
      onComplete();
    }, holdAt100Ms);
  }, stepDelayMs);
}
