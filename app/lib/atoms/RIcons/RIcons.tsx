/** Small line icons shared across the site. Decorative: always aria-hidden. */

/** The design's right arrow (`#arrow` in its icon sprite). */
export function Arrow({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" className={className} viewBox="0 0 16 16">
      <path
        d="M3 8h9.5M8.5 4l4 4-4 4"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.6"
      />
    </svg>
  );
}

/** The X on close buttons (popups, the side menu, the calculator). */
export function CloseIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 14 14">
      <path
        d="M2 2l10 10M12 2L2 12"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="1.8"
      />
    </svg>
  );
}
