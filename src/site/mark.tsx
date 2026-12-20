/**
 * The logo: a silver seal with a keyhole, its corner coming up red. `open` pulls the corner further.
 * The favicon and app icons are rendered from this same drawing (see og.html).
 */
export function Mark({ open = false, className, square = false }: { open?: boolean; className?: string; square?: boolean }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" className={className} aria-hidden>
      <defs>
        <linearGradient id="mk-face" x1="8" y1="2" x2="50" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#fff" />
          <stop offset=".42" stopColor="#dfe3e8" />
          <stop offset=".56" stopColor="#f8f9fa" />
          <stop offset="1" stopColor="#b9c0c9" />
        </linearGradient>
        <linearGradient id="mk-flap" x1="51" y1="13" x2="37" y2="27" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#ffb3a6" />
          <stop offset=".28" stopColor="#f4604f" />
          <stop offset="1" stopColor="#cf3229" />
        </linearGradient>
        <linearGradient id="mk-hole" x1="0" y1="18" x2="0" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#0c0d10" />
          <stop offset="1" stopColor="#2b2f37" />
        </linearGradient>
        <clipPath id="mk-clip">
          <rect width="64" height="64" rx={square ? 0 : 15} />
        </clipPath>
      </defs>
      <g clipPath="url(#mk-clip)">
        <rect width="64" height="64" fill="url(#mk-face)" />
        <path d="M27.5 18.5a10.8 10.8 0 0 1 5.9 19.85l3.1 12.7a2.4 2.4 0 0 1-2.33 2.95H20.83a2.4 2.4 0 0 1-2.33-2.95l3.1-12.7A10.8 10.8 0 0 1 27.5 18.5Z" transform="translate(.8 4.6) scale(.92)" fill="url(#mk-hole)" />
        <g style={{ transformOrigin: "64px 0px", transform: open ? "scale(1.13)" : undefined, transition: "transform 520ms cubic-bezier(.3,1.5,.5,1)" }}>
          <path d="M34-4V0L64 30H68V-4Z" fill="#15171b" />
          <path d="M34 0 64 30 41 28.6Q35.6 28.2 35.2 22.8Z" fill="#000" opacity=".28" transform="translate(-1.6 2.2)" />
          <path d="M34 0 64 30 41 28.6Q35.6 28.2 35.2 22.8Z" fill="url(#mk-flap)" />
        </g>
        {square ? null : <rect x=".75" y=".75" width="62.5" height="62.5" rx="14.25" fill="none" stroke="#14161a" strokeOpacity=".16" strokeWidth="1.5" />}
      </g>
    </svg>
  );
}
