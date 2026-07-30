'use client';

import { useState, useEffect, useRef } from 'react';

function getNextMidnightUTC(nowMs: number): number {
  const now = new Date(nowMs);
  return Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate() + 1,
    0, 0, 0, 0
  );
}

function formatTime(diffMs: number): string {
  if (diffMs <= 0) return '00:00:00';
  const pad = (n: number) => String(n).padStart(2, '0');
  const hours = Math.floor(diffMs / (1000 * 60 * 60));
  const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((diffMs % (1000 * 60)) / 1000);
  return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
}

export default function CountdownTimer() {
  const [timeLeft, setTimeLeft] = useState<string>('--:--:--');
  const offsetRef = useRef<number>(0);

  useEffect(() => {
    let intervalId: NodeJS.Timeout;

    async function initTimer() {
      // 1. Fetch server time & estimate latency
      try {
        const fetchedAt = Date.now();
        const res = await fetch('/api/server-time');
        const { serverTime } = await res.json();
        const latency = (Date.now() - fetchedAt) / 2;
        offsetRef.current = serverTime - fetchedAt + latency;
      } catch {
        offsetRef.current = 0; // Fallback to client time
      }

      // 2. Define tick function
      const tick = () => {
        const accurateNow = Date.now() + offsetRef.current;
        const target = getNextMidnightUTC(accurateNow);
        setTimeLeft(formatTime(target - accurateNow));
      };

      // 3. Start timer
      tick();
      intervalId = setInterval(tick, 1000);
    }

    initTimer();

    // Correct cleanup on unmount
    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, []);

  return (
    <div className="flex items-center justify-center gap-2">
      <h1 className="text-xs md:text-[24px] font-medium text-black whitespace-nowrap">
        Next Movie Drops in:
      </h1>
      <h1 className="text-base md:text-[24px] font-bold text-[#009951] tabular-nums min-w-[70px] md:min-w-[110px]">
        {timeLeft}
      </h1>
    </div>
  );
}