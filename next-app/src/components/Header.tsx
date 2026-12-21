// Site header, shared by every page. `prefix` is how the old page wrote its links: "" (same folder), "../" (program pages) or "/" (the 404 page).
const NAV: [string, string, string][] = [['index', 'Home', 'index.html'], ['how-it-works', 'How it Works', 'how-it-works.html'], ['plans', 'Diet Plans', 'plans.html'], ['programs', 'Conditions', 'programs.html'], ['why-us', 'About', 'why-us.html']];

export function Header({ prefix = '', active }: { prefix?: string; active?: string }) {
  // Links go straight to the clean address (/plans, not plans.html), so no click waits on a redirect.
  const href = (file: string) => '/' + file.replace(/\.html$/, '').replace(/^index$/, '');
  return (
    <header className="hd" id="hd"><div className="wrap hdin">
      <a className="brand lbimg" href={href('index.html')} aria-label="Love biteee home"><img src={prefix + 'brand/lb-logo.webp?v=2'} srcSet={prefix + 'brand/lb-logo-360w.webp 360w, ' + prefix + 'brand/lb-logo-600w.webp 600w, ' + prefix + 'brand/lb-logo.webp?v=2 1200w'} sizes="200px" alt="Love biteee. Love & Health in Every Bite." width="1200" height="293" decoding="async" /></a>
      <nav id="nav" aria-label="Main">{NAV.map(([key, label, file]) => <a key={key} href={href(file)} aria-current={active === key ? 'page' : undefined}>{label}</a>)}</nav>
      <div className="lang" role="group" aria-label="Language"><button id="l-en" aria-pressed="true">EN</button><button id="l-ta" aria-pressed="false" lang="ta">தமிழ்</button></div>
      <a className="btn s" href={href('create-plan.html')}><svg aria-hidden="true"><use href="#user"></use></svg><span>Create my plan</span></a>
      <button className="burger" id="burger" aria-label="Menu" aria-expanded="false" aria-controls="nav"><span></span></button>
    </div></header>
  );
}
