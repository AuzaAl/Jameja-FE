"use client";

import { useState, useEffect } from "react";

/**
 * Isolated 1-second digital clock for KDS/BDS headers so the parent header
 * does not re-render every second.
 */
export function LiveClock() {
  const [timeStr, setTimeStr] = useState<string>("--:--");

  useEffect(() => {
    function updateTime() {
      const now = new Date();
      const hours = String(now.getHours()).padStart(2, "0");
      const minutes = String(now.getMinutes()).padStart(2, "0");
      setTimeStr(`${hours}:${minutes}`);
    }
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <time
      suppressHydrationWarning
      className="text-[length:var(--fs-kds-clock)] font-semibold tracking-tight text-foreground tabular-nums"
    >
      {timeStr}
    </time>
  );
}
