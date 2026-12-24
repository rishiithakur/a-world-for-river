"use client";

/**
 * Ornate champagne-gold & rose botanical corner filigree for River's portrait frames.
 * Designed so corners enhance the borders without covering the photograph inside.
 */
export function FloralFrameAccent() {
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden="true">
      {/* Top-left rose & gold curl */}
      <svg viewBox="0 0 72 72" className="absolute -left-2.5 -top-2.5 h-10 w-10 text-gold drop-shadow">
        <path
          d="M10 56 C10 26, 26 10, 56 10"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <path d="M12 28 C6 24, 6 16, 14 14" fill="none" stroke="currentColor" strokeOpacity="0.65" strokeWidth="1" />
        <circle cx="16" cy="16" r="5" fill="#A83F59" />
        <circle cx="15.5" cy="15.5" r="3" fill="#D79AA6" />
        <circle cx="16" cy="16" r="1.4" fill="#C9A66B" />
      </svg>

      {/* Bottom-right mirrored rose & gold curl */}
      <svg viewBox="0 0 72 72" className="absolute -bottom-2.5 -right-2.5 h-10 w-10 rotate-180 text-gold drop-shadow">
        <path
          d="M10 56 C10 26, 26 10, 56 10"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <path d="M12 28 C6 24, 6 16, 14 14" fill="none" stroke="currentColor" strokeOpacity="0.65" strokeWidth="1" />
        <circle cx="16" cy="16" r="5" fill="#A83F59" />
        <circle cx="15.5" cy="15.5" r="3" fill="#D79AA6" />
        <circle cx="16" cy="16" r="1.4" fill="#C9A66B" />
      </svg>
    </div>
  );
}
