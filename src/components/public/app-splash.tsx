/** Launch animation for the installed app only (see .app-splash in
 * globals.css): the two halves of the logo glide together, the name and
 * tagline appear, then it all fades into the page. Pure CSS, so it removes itself even if JavaScript never loads. */
export function AppSplash() {
  return (
    <div className="app-splash" aria-hidden="true">
      <svg className="app-splash-icon" viewBox="7 7 146 146">
        <circle cx="80" cy="80" r="71" fill="#121215" />
        <g className="app-splash-left">
          <ellipse cx="80" cy="80" rx="43" ry="17" fill="none" stroke="#fff" strokeWidth="7" transform="rotate(-25 80 80)" />
        </g>
        <g className="app-splash-right">
          <ellipse cx="80" cy="80" rx="43" ry="17" fill="none" stroke="#fff" strokeWidth="7" transform="rotate(25 80 80)" />
        </g>
        <circle className="app-splash-dot" cx="80" cy="80" r="12.5" fill="#b91c1c" />
      </svg>
      <p className="app-splash-name font-brand">
        <span>Ingloble</span> News
      </p>
      <div className="app-splash-tag">
        <p>True News, On Time</p>
        <p className="app-splash-by">by Ram Kumar Gupta and Team</p>
      </div>
    </div>
  );
}
