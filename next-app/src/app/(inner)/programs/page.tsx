// Ported from the old static page programs.html (/programs). Markup, text and classes are unchanged.
import { Sprite, SkipLink } from '@/components/Chrome';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { ClientScripts } from '@/components/ClientScripts';

export default function Page() {
  return (
    <>
      <title>{"Diet programs: weight loss, muscle gain, PCOS, thyroid, diabetes | Love biteee"}</title>
      <meta name="description" content="Indian-food diet programs for weight loss, muscle gain, eating better, PCOS or PCOD, thyroid and diabetes, with the research behind each and a sample day." />
      <link rel="canonical" href="https://lovebiteee.com/programs" />
      <meta name="robots" content="index,follow,max-image-preview:large" />
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content="Love biteee" />
      <meta property="og:locale" content="en_IN" />
      <meta property="og:title" content="Diet programs: weight loss, muscle gain, PCOS, thyroid, diabetes | Love biteee" />
      <meta property="og:description" content="Indian-food diet programs for weight loss, muscle gain, eating better, PCOS or PCOD, thyroid and diabetes, with the research behind each and a sample day." />
      <meta property="og:url" content="https://lovebiteee.com/programs" />
      <meta property="og:image" content="https://lovebiteee.com/og-logo.png" />
      <meta name="twitter:card" content="summary_large_image" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: "{\"@context\":\"https://schema.org\",\"@type\":\"WebPage\",\"name\":\"Diet programs: weight loss, muscle gain, PCOS, thyroid, diabetes | Love biteee\",\"url\":\"https://lovebiteee.com/programs\",\"description\":\"Indian-food diet programs for weight loss, muscle gain, eating better, PCOS or PCOD, thyroid and diabetes, with the research behind each and a sample day.\",\"inLanguage\":\"en-IN\",\"dateModified\":\"2026-12-09\",\"isPartOf\":{\"@type\":\"WebSite\",\"name\":\"Love biteee\",\"url\":\"https://lovebiteee.com/\"}}" }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: "{\"@context\":\"https://schema.org\",\"@type\":\"BreadcrumbList\",\"itemListElement\":[{\"@type\":\"ListItem\",\"position\":1,\"name\":\"Home\",\"item\":\"https://lovebiteee.com/\"},{\"@type\":\"ListItem\",\"position\":2,\"name\":\"Programs\",\"item\":\"https://lovebiteee.com/programs\"}]}" }} />
<Sprite />
<SkipLink />
<Header />
<main id="top"><section className="ph "><div className="wrap"><h1>Eating well, one goal at a time</h1><p>Six programs, each with the research behind it, a sample Indian day, the foods to favour and your questions answered.</p></div><svg className="lf lf1" aria-hidden="true"><use href="#lf"></use></svg><svg className="lf lf2" aria-hidden="true"><use href="#lf"></use></svg></section><section className="sec"><div className="wrap"><ul className="pcards"><li><a href="/programs/weight-loss" className="pc-wl"><img src="media/food3.webp" alt="Sprout and pomegranate salad bowl" width="900" height="502" loading="lazy" decoding="async" /><b>Weight loss</b><span>Lose weight without giving up idli, dosa or rice.</span></a></li><li><a href="/programs/muscle-gain" className="pc-mg"><img src="media/food8.webp" alt="Egg curry with roti" width="640" height="953" loading="lazy" decoding="async" /><b>Muscle gain</b><span>Build muscle on dal, eggs and curd, not expensive powders.</span></a></li><li><a href="/programs/eat-better" className="pc-eb"><img src="media/food2.webp" alt="Thali with dal, greens, millet, chapati and curd" width="900" height="502" loading="lazy" decoding="async" /><b>Eat better</b><span>Eat well every day, the way your kitchen already does.</span></a></li><li><a href="/programs/pcos" className="pc-pc"><img src="media/food7.webp" alt="Ragi porridge with banana and nuts" width="640" height="953" loading="lazy" decoding="async" /><b>PCOS or PCOD</b><span>A calmer way to eat with PCOS, checked by a dietitian.</span></a></li><li><a href="/programs/thyroid" className="pc-th"><img src="media/food1.webp" alt="Idli with sambar and chutney" width="900" height="502" loading="lazy" decoding="async" /><b>Thyroid</b><span>Eat well with a thyroid condition, without the food myths.</span></a></li><li><a href="/programs/diabetes" className="pc-di"><img src="media/food9.webp" alt="Sprout and lentil salad with lemon" width="640" height="953" loading="lazy" decoding="async" /><b>Diabetes</b><span>Eat Indian food with diabetes, with fewer refined carbs.</span></a></li></ul></div></section></main>
<Footer company={["why-us","how-it-works","plans","blog","account"]} />
      <ClientScripts names={["site","i18n-pages","notice","cta-bar","content"]} />
    </>
  );
}
