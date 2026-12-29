/** Animated continuation of the phone's own launch screen, for the installed
 * app only (see .app-splash in globals.css). The OS splash can't be animated,
 * so this starts as a copy of it — same icon, size and background — then moves.
 * Pure CSS: it removes itself even if JavaScript never loads. */
export function AppSplash() {
  return (
    <div className="app-splash" aria-hidden="true">
      <svg className="app-splash-icon" viewBox="7 7 146 146">
        <circle cx="80" cy="80" r="71" fill="#121215" />
        <g className="app-splash-ring-a">
          <ellipse cx="80" cy="80" rx="43" ry="17" fill="none" stroke="#fff" strokeWidth="7" />
        </g>
        <g className="app-splash-ring-b">
          <ellipse cx="80" cy="80" rx="43" ry="17" fill="none" stroke="#fff" strokeWidth="7" />
        </g>
        <circle className="app-splash-dot" cx="80" cy="80" r="12.5" fill="#b91c1c" />
      </svg>
      <p className="app-splash-name font-brand">
        <span>Ingloble</span> News
      </p>
    </div>
  );
}
