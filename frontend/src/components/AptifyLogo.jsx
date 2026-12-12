// Separate reusable Aptify brand mark matching frontend/src/assets/aptify-logo.png.
export default function AptifyLogo({ size = 'md', iconOnly = false, subtitle = '' }) {
  const iconDim = size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-10 w-10' : 'h-9 w-9';
  const textSize = size === 'sm' ? 'text-base' : size === 'lg' ? 'text-xl' : 'text-lg';
  const gradId = `aptify-grad-${size}-${iconOnly ? 'i' : 'f'}`;

  return (
    <span className="inline-flex min-w-0 items-center gap-2.5">
      <svg
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
        className={`${iconDim} shrink-0 transition-transform duration-200 hover:scale-105`}
      >
        <defs>
          <linearGradient id={gradId} x1="8" y1="54" x2="54" y2="10" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FF4F30" />
            <stop offset="55%" stopColor="#FF784F" />
            <stop offset="100%" stopColor="#FFA25B" />
          </linearGradient>
        </defs>
        {/* Stylized 'A' legs with upward swoosh crossbar */}
        <path
          d="M9 53L25.5 14.5C27.2 10.6 32.8 10.6 34.5 14.5L51 53H41.2L30 26.2L24.5 39.2C30.8 34.8 38.4 31.6 46.5 30.2C36.8 34.2 28.4 39.8 21.8 47.4L18.8 53H9Z"
          fill={`url(#${gradId})`}
        />
        {/* 4-point sparkle star */}
        <path
          d="M50.5 7.5L52.6 14.4L59.5 16.5L52.6 18.6L50.5 25.5L48.4 18.6L41.5 16.5L48.4 14.4L50.5 7.5Z"
          fill={`url(#${gradId})`}
        />
      </svg>

      {!iconOnly && (
        <span className="min-w-0">
          <span className={`block truncate font-bold tracking-tight text-[var(--text-primary)] ${textSize}`}>
            Aptify
          </span>
          {subtitle && (
            <span className="block truncate text-[11px] font-normal text-[var(--text-secondary)]">
              {subtitle}
            </span>
          )}
        </span>
      )}
    </span>
  );
}
