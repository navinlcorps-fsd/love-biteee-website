// Site footer, shared by every page. `company` lists the links the old page showed under "Company" (a few old pages leave some out).
const COMPANY: Record<string, [string, string]> = { 'why-us': ['Why us', 'why-us.html'], 'how-it-works': ['How it works', 'how-it-works.html'], plans: ['Plans', 'plans.html'], blog: ['Blog', 'blog'], account: ['My account', 'account.html'], contact: ['Contact', 'contact.html'] };
const PROGRAMS: [string, string][] = [['Weight loss', 'weight-loss'], ['Muscle gain', 'muscle-gain'], ['Eat better', 'eat-better'], ['PCOS or PCOD', 'pcos'], ['Thyroid', 'thyroid'], ['Diabetes', 'diabetes']];
const LEGAL: [string, string][] = [['Privacy policy', 'privacy.html'], ['Terms', 'terms.html'], ['Refunds and changes', 'refund.html'], ['Data requests', 'data-request.html']];

export function Footer({ prefix = '', company = ['why-us', 'how-it-works', 'plans', 'blog', 'account', 'contact'] }: { prefix?: string; company?: string[] }) {
  const p = prefix;
  const go = (file: string) => '/' + file.replace(/\.html$/, '');   // clean address, no redirect
  return (
    <footer><div className="wrap fc">
      <div><a className="brand lbimg" href="/" aria-label="Love biteee home"><img src={p + 'brand/lb-logo.webp?v=2'} srcSet={p + 'brand/lb-logo-360w.webp 360w, ' + p + 'brand/lb-logo-600w.webp 600w, ' + p + 'brand/lb-logo.webp?v=2 1200w'} sizes="200px" alt="Love biteee. Love & Health in Every Bite." width="1200" height="293" decoding="async" /></a><p>Indian-food diet and nutrition plans, built around your food and your safety.</p></div>
      <div><p className="fh">Programs</p>{PROGRAMS.map(([label, slug]) => <a key={slug} href={`/programs/${slug}`}>{label}</a>)}</div>
      <div><p className="fh">Company</p>{company.map(k => <a key={k} href={go(COMPANY[k][1])}>{COMPANY[k][0]}</a>)}</div>
      <div><p className="fh">Legal</p>{LEGAL.map(([label, file]) => <a key={file} href={go(file)}>{label}</a>)}</div>
    </div><div className="wrap fb"><p>Plans are general nutrition guidance, not medical advice. Nutrient values come from the ICMR-NIN Indian Food Composition Tables 2017 where available, and are estimates for prepared dishes. Health conditions, allergies, pregnancy and eating-disorder history need professional review.</p><span>© 2026 Love biteee</span></div></footer>
  );
}
