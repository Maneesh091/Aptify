import { useEffect, useRef, useState } from 'react';

// Server-synced countdown timer that fires onExpire once when time hits 00:00.
export default function Timer({ expiresAt, onExpire }) {
  const [secondsLeft, setSecondsLeft] = useState(() =>
    Math.max(0, Math.floor((new Date(expiresAt).getTime() - Date.now()) / 1000))
  );
  const expiredFiredRef = useRef(false);

  useEffect(() => {
    expiredFiredRef.current = false;

    const tick = () => {
      const remaining = Math.max(0, Math.floor((new Date(expiresAt).getTime() - Date.now()) / 1000));
      setSecondsLeft(remaining);
      if (remaining === 0 && !expiredFiredRef.current) {
        expiredFiredRef.current = true;
        onExpire?.();
      }
    };

    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [expiresAt, onExpire]);

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');
  const isCritical = secondsLeft <= 60;

  return (
    <div
      className={`font-mono-timer flex items-center gap-2 rounded-xl border px-3.5 py-1.5 text-sm font-bold transition ${
        isCritical
          ? 'animate-pulse border-rose-500/60 bg-rose-500/15 text-rose-300'
          : 'border-indigo-500/40 bg-indigo-500/10 text-indigo-200'
      }`}
    >
      <span className={`h-2 w-2 rounded-full ${isCritical ? 'bg-rose-400' : 'bg-emerald-400'}`} />
      <span>{mins}:{secs}</span>
    </div>
  );
}

