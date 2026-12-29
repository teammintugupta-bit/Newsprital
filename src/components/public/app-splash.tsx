/** Launch animation for the installed app only (see .app-splash in
 * globals.css): the logo slowly appears out of the dark, then fades into the
 * page. Pure CSS, so it removes itself even if JavaScript never loads. */
export function AppSplash() {
  return (
    <div className="app-splash" aria-hidden="true">
      <svg className="app-splash-icon" viewBox="7 7 146 146">
        <circle cx="80" cy="80" r="71" fill="#121215" />
        <ellipse className="app-splash-ring" cx="80" cy="80" rx="43" ry="17" fill="none" stroke="#fff" strokeWidth="7" pathLength="1" transform="rotate(-25 80 80)" />
        <ellipse className="app-splash-ring app-splash-ring-second" cx="80" cy="80" rx="43" ry="17" fill="none" stroke="#fff" strokeWidth="7" pathLength="1" transform="rotate(25 80 80)" />
        <circle className="app-splash-dot" cx="80" cy="80" r="12.5" fill="#b91c1c" />
      </svg>
      <p className="app-splash-name font-brand">
        <span>Ingloble</span> News
      </p>
    </div>
  );
}
