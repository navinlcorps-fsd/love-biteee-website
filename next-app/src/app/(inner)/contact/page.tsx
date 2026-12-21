// Ported from the old static page contact.html (/contact). Markup, text and classes are unchanged.
import { Sprite, SkipLink } from '@/components/Chrome';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { ClientScripts } from '@/components/ClientScripts';

export default function Page() {
  return (
    <>
      <title>{"Contact | Love biteee"}</title>
      <meta name="description" content="How to reach Love biteee for support, refunds, data requests and complaints." />
      <link rel="canonical" href="https://lovebiteee.com/contact" />
      <meta name="robots" content="index,follow,max-image-preview:large" />
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content="Love biteee" />
      <meta property="og:locale" content="en_IN" />
      <meta property="og:title" content="Contact | Love biteee" />
      <meta property="og:description" content="How to report a problem with your diet plan, how long you have, and what a change costs." />
      <meta property="og:url" content="https://lovebiteee.com/contact" />
      <meta property="og:image" content="https://lovebiteee.com/og-logo.png" />
      <meta name="twitter:card" content="summary_large_image" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: "{\"@context\":\"https://schema.org\",\"@type\":\"WebPage\",\"name\":\"Contact | Love biteee\",\"url\":\"https://lovebiteee.com/contact\",\"description\":\"How to report a problem with your diet plan, how long you have, and what a change costs.\",\"inLanguage\":\"en-IN\",\"dateModified\":\"2026-12-09\",\"isPartOf\":{\"@type\":\"WebSite\",\"name\":\"Love biteee\",\"url\":\"https://lovebiteee.com/\"}}" }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: "{\"@context\":\"https://schema.org\",\"@type\":\"BreadcrumbList\",\"itemListElement\":[{\"@type\":\"ListItem\",\"position\":1,\"name\":\"Home\",\"item\":\"https://lovebiteee.com/\"},{\"@type\":\"ListItem\",\"position\":2,\"name\":\"Refunds and changes\",\"item\":\"https://lovebiteee.com/contact\"}]}" }} />
<Sprite />
<SkipLink />
<Header />
<main id="top"><section className="ph "><div className="wrap"><h1>Contact us</h1><p>How to reach us for support, refunds, data requests and complaints.</p></div><svg className="lf lf1" aria-hidden="true"><use href="#lf"></use></svg><svg className="lf lf2" aria-hidden="true"><use href="#lf"></use></svg></section><article className="art"><div className="wrap"><h2>Get help with your plan</h2><p>Sign in to <a href="/account">your account</a> and use "Report a problem". It reaches our team directly, and we reply within 2 working days. Please include your order reference if you write to us another way.</p><h2>Refunds</h2><p>Read the <a href="/refund">refunds and changes policy</a>, then ask from your account or write to us with your order reference.</p><h2>Your data</h2><p>To see, correct or delete your data, use <a href="/data-request">data requests</a>, or delete your account yourself from the account page.</p><div id="siteinfo"></div></div></article></main>
<Footer />
      <ClientScripts names={["site","i18n-pages","notice","cta-bar","site-info","content"]} />
    </>
  );
}
