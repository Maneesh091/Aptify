import { useEffect, useRef, useState } from 'react';

// Server-synced countdown timer in calm editorial styling.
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
      className={`font-mono-timer flex items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-semibold transition-colors duration-300 ${
        isCritical ? 'animate-pulse' : ''
      }`}
      style={{
        backgroundColor: isCritical ? 'var(--danger-soft)' : 'var(--bg-subtle)',
        borderColor: isCritical ? 'var(--danger)' : 'var(--border-hairline)',
        color: isCritical ? 'var(--danger)' : 'var(--text-primary)',
      }}
    >
      <span
        className="h-2 w-2 rounded-full"
        style={{ backgroundColor: isCritical ? 'var(--danger)' : 'var(--success)' }}
      />
      <span>
        {mins}:{secs}
      </span>
    </div>
  );
}
