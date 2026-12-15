// Play once when the app loads; route changes do not remount the app shell.
export function introShouldPlay() {
  return !window.matchMedia('(prefers-reduced-motion: reduce)').matches
}
