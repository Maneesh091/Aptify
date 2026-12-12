import { useEffect, useState } from 'react';

const SIZES = {
  sm: 'h-8 w-8 rounded-lg text-[11px]',
  md: 'h-9 w-9 rounded-xl text-xs',
  lg: 'h-11 w-11 rounded-2xl text-sm',
  xl: 'h-20 w-20 rounded-2xl text-xl',
};

// Renders a user's uploaded profile photo with clean initials fallback.
export default function UserAvatar({ name = 'User', avatar = '', size = 'md', className = '' }) {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [avatar]);

  const initials = (name || 'U')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const sizeCls = SIZES[size] || SIZES.md;

  if (avatar && !imgError) {
    return (
      <img
        src={avatar}
        alt={name}
        onError={() => setImgError(true)}
        className={`${sizeCls} shrink-0 border border-[var(--border-hairline)] object-cover ${className}`}
      />
    );
  }

  return (
    <div
      className={`${sizeCls} flex shrink-0 items-center justify-center border border-[var(--border-hairline)] bg-[var(--bg-subtle)] font-semibold text-[var(--text-primary)] ${className}`}
    >
      {initials}
    </div>
  );
}
