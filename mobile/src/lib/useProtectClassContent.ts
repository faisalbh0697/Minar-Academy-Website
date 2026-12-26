import { usePreventScreenCapture } from "expo-screen-capture";

/**
 * Blocks screenshots and screen recording while class content is on screen.
 * `key` must be unique per mounted screen so overlapping navigations do not
 * re-enable capture when only one of them unmounts.
 */
export function useProtectClassContent(key: string): void {
  usePreventScreenCapture(key);
}
