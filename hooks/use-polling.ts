"use client";

import { useEffect, useRef } from "react";

/**
 * 화면이 보이는 동안만 주기적으로 부른다. 앞선 호출과 겹치지 않고, 연속 5회 실패하면 멈춘다.
 * run 은 성공하면 true 를 돌려준다.
 */
export function usePolling(
  run: () => Promise<boolean>,
  intervalMs: number,
  enabled: boolean,
) {
  const runRef = useRef(run);
  runRef.current = run;

  useEffect(() => {
    if (!enabled) return;
    let failures = 0;
    let busy = false;
    const tick = async () => {
      if (document.hidden || busy || failures >= 5) return;
      busy = true;
      failures = (await runRef.current().catch(() => false)) ? 0 : failures + 1;
      busy = false;
    };
    tick();
    const interval = setInterval(tick, intervalMs);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [intervalMs, enabled]);
}
