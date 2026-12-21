// charset and viewport are added by Next itself.
// Head tags shared by every page of the old site (icons, preloaded fonts, stylesheets).
export const CommonHead = () => (
  <>
    <meta name="theme-color" content="#FDF6EB" />
    <link rel="icon" href="/favicon.ico?v=2" sizes="48x48" />
    <link rel="icon" href="/icon-32.png?v=2" type="image/png" sizes="32x32" />
    <link rel="apple-touch-icon" href="/icon-180.png?v=2" />
    <link rel="preload" href="/fonts/zalando-sans-400.woff2" as="font" type="font/woff2" crossOrigin="" />
    <link rel="preload" href="/fonts/lobster.woff2" as="font" type="font/woff2" crossOrigin="" />
    <link rel="stylesheet" href="/fonts.css" />
    <link rel="stylesheet" href="/home.css?v=45" />
    <link rel="stylesheet" href="/inner.css?v=6" />
  </>
);
