const ADSENSE_CLIENT_ID = "ca-pub-9898956287477555";

/**
 * Google's ad script, rendered only on pages that carry our own content.
 * AdSense does not allow ads on screens that just repeat other outlets'
 * material. React hoists an async script into <head> and loads it once.
 */
export function AdSenseScript() {
  return (
    <script
      async
      src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT_ID}`}
      crossOrigin="anonymous"
    />
  );
}
