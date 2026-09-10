import { useEffect, useRef } from "react";

const DEFAULT_IDLE_MS = 8 * 60 * 1000; // 8 minutes — inside the 5–10 min window from Section 18

const ACTIVITY_EVENTS: (keyof WindowEventMap)[] = [
  "mousemove",
  "mousedown",
  "keydown",
  "scroll",
  "touchstart",
];

/**
 * Calls `onIdle` once the user has been inactive for `timeoutMs`.
 * Any listed activity event resets the timer. Only runs while `enabled`
 * is true, so it can be turned off entirely when there's no active session.
 */
export function useIdleLogout(
  onIdle: () => void,
  enabled: boolean,
  timeoutMs: number = DEFAULT_IDLE_MS
) {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!enabled) return;

    const resetTimer = () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(onIdle, timeoutMs);
    };

    resetTimer();
    ACTIVITY_EVENTS.forEach((evt) => window.addEventListener(evt, resetTimer));

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      ACTIVITY_EVENTS.forEach((evt) => window.removeEventListener(evt, resetTimer));
    };
  }, [enabled, onIdle, timeoutMs]);
}
