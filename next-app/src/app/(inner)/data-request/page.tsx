// Ported from the old static page data-request.html (/data-request). Markup, text and classes are unchanged.
import { Sprite, SkipLink } from '@/components/Chrome';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { ClientScripts } from '@/components/ClientScripts';

export default function Page() {
  return (
    <>
      <title>{"Data requests: access or delete your data | Love biteee"}</title>
      <meta name="description" content="Ask Love biteee for a copy of your data or to delete it." />
      <link rel="canonical" href="https://lovebiteee.com/data-request" />
      <meta name="robots" content="index,follow,max-image-preview:large" />
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content="Love biteee" />
      <meta property="og:locale" content="en_IN" />
      <meta property="og:title" content="Data requests: access or delete your data | Love biteee" />
      <meta property="og:description" content="Ask Love biteee for a copy of your data or to delete it." />
      <meta property="og:url" content="https://lovebiteee.com/data-request" />
      <meta property="og:image" content="https://lovebiteee.com/og-logo.png" />
      <meta name="twitter:card" content="summary_large_image" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: "{\"@context\":\"https://schema.org\",\"@type\":\"WebPage\",\"name\":\"Data requests: access or delete your data | Love biteee\",\"url\":\"https://lovebiteee.com/data-request\",\"description\":\"Ask Love biteee for a copy of your data or to delete it.\",\"inLanguage\":\"en-IN\",\"dateModified\":\"2026-12-09\",\"isPartOf\":{\"@type\":\"WebSite\",\"name\":\"Love biteee\",\"url\":\"https://lovebiteee.com/\"}}" }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: "{\"@context\":\"https://schema.org\",\"@type\":\"BreadcrumbList\",\"itemListElement\":[{\"@type\":\"ListItem\",\"position\":1,\"name\":\"Home\",\"item\":\"https://lovebiteee.com/\"},{\"@type\":\"ListItem\",\"position\":2,\"name\":\"Data requests\",\"item\":\"https://lovebiteee.com/data-request\"}]}" }} />
<Sprite />
<SkipLink />
<Header />
<main id="top"><section className="ph "><div className="wrap"><h1>Your data, your call</h1><p>Ask for a copy of your data, a correction or deletion. If you have an account, you can also delete it yourself from your account page.</p></div><svg className="lf lf1" aria-hidden="true"><use href="#lf"></use></svg><svg className="lf lf2" aria-hidden="true"><use href="#lf"></use></svg></section><article className="art"><div className="wrap"><form className="drform" id="drform" method="post" noValidate><label>Email used for your plan<input type="email" name="email" required autoComplete="email" /></label><label>What do you need?<select name="kind"><option value="access">Get a copy of my data</option><option value="delete">Delete my data</option><option value="correct">Correct my data</option></select></label><label>Details (optional)<textarea name="details" rows={3} maxLength={1000} defaultValue={""} /></label><label className="chk"><input type="checkbox" name="ok" required /> I confirm this is my email and I understand it may take up to 30 days.</label><input type="text" name="website" className="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" /><button className="btn" type="submit">Send request</button><p className="fine" id="drmsg" role="status"></p></form></div></article></main>
<Footer />
      <ClientScripts names={["site","i18n-pages","notice","turnstile","data-request","cta-bar","content"]} />
    </>
  );
}
