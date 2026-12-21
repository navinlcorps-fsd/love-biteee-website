// Ported from the old static page how-it-works.html (/how-it-works). Markup, text and classes are unchanged.
import { Sprite, SkipLink } from '@/components/Chrome';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { ClientScripts } from '@/components/ClientScripts';

export default function Page() {
  return (
    <>
      <title>{"How it works: from questions to a diet plan in two minutes | Love biteee"}</title>
      <meta name="description" content="Answer a few questions, see your calories and protein free, pay once for ₹911, and get a reviewed 7-day diet plan from Indian foods." />
      <link rel="canonical" href="https://lovebiteee.com/how-it-works" />
      <meta name="robots" content="index,follow,max-image-preview:large" />
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content="Love biteee" />
      <meta property="og:locale" content="en_IN" />
      <meta property="og:title" content="How it works: from questions to a diet plan in two minutes | Love biteee" />
      <meta property="og:description" content="Answer a few questions, see your calories and protein free, pay once for ₹911, and get a reviewed 7-day diet plan from Indian foods." />
      <meta property="og:url" content="https://lovebiteee.com/how-it-works" />
      <meta property="og:image" content="https://lovebiteee.com/og-logo.png" />
      <meta name="twitter:card" content="summary_large_image" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: "{\"@context\":\"https://schema.org\",\"@type\":\"WebPage\",\"name\":\"How it works: from questions to a diet plan in two minutes | Love biteee\",\"url\":\"https://lovebiteee.com/how-it-works\",\"description\":\"Answer a few questions, see your calories and protein free, pay once for ₹911, and get a reviewed 7-day diet plan from Indian foods.\",\"inLanguage\":\"en-IN\",\"dateModified\":\"2026-12-09\",\"isPartOf\":{\"@type\":\"WebSite\",\"name\":\"Love biteee\",\"url\":\"https://lovebiteee.com/\"}}" }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: "{\"@context\":\"https://schema.org\",\"@type\":\"BreadcrumbList\",\"itemListElement\":[{\"@type\":\"ListItem\",\"position\":1,\"name\":\"Home\",\"item\":\"https://lovebiteee.com/\"},{\"@type\":\"ListItem\",\"position\":2,\"name\":\"How it works\",\"item\":\"https://lovebiteee.com/how-it-works\"}]}" }} />
<Sprite />
<SkipLink />
<Header />
<main id="top"><section className="ph "><div className="wrap"><h1>From questions to a plan in two minutes</h1><p>Four steps, and you know exactly what you get before you pay.</p><a className="btn" href="/create-plan"><span>Create my plan</span></a></div><svg className="lf lf1" aria-hidden="true"><use href="#lf"></use></svg><svg className="lf lf2" aria-hidden="true"><use href="#lf"></use></svg></section><section className="sec hhooks"><div className="wrap"><ul className="hk"><li><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9"></circle><path d="M12 7v5l3 2"></path></svg><b>2 minutes</b><span>A few questions about you.</span></li><li><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"></path></svg><b>Your foods</b><span>Built around what you already eat.</span></li><li><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12l5 5L20 7"></path></svg><b>Then decide</b><span>Pay ₹911 once, only if you want the plan.</span></li></ul></div></section><section className="sec"><div className="wrap "><h2><span>Four steps</span></h2><div className="s4"><div className="stp"><b>1</b><h3>Tell us about you</h3><p>Age, sex, height, weight, how active you are and your goal.</p></div><div className="stp"><b>2</b><h3>Choose your foods</h3><p>Pick the vegetables, grains, pulses, dairy and non-veg foods you enjoy. Mark allergies and the foods you avoid.</p></div><div className="stp"><b>3</b><h3>Choose your plan</h3><p>Pick your plan and check out. Your daily calorie, protein, carbs, fat and fibre targets then appear in your dashboard.</p></div><div className="stp"><b>4</b><h3>Pay once, we prepare it</h3><p>One payment of ₹911 for a 7-day menu. We prepare it and check it automatically, and send it within minutes. With a medical condition or allergy, a doctor reviews it first: 24 to 48 hours.</p></div></div></div></section><section className="sec"><div className="wrap "><h2><span>What to expect</span></h2><div className="cards"><div className="card"><i>1</i><h3>What is in your plan</h3><p>Daily calorie and protein targets, meals built from your foods, portions in household measures, swaps for any item and an estimated cost per day.</p></div><div className="card"><i>2</i><h3>How the numbers work</h3><p>We use the Mifflin-St Jeor formula for resting energy, multiply by your activity level, then adjust gently for your goal. Protein is set per kilogram of body weight.</p></div><div className="card"><i>3</i><h3>What happens after you pay</h3><p>Your plan is checked against your allergies and calorie floor. We prepare it and check it against safety rules, and a doctor reviews it if you have a medical condition or allergy. Then it is sent to you. If something is wrong, report it within 7 days and we change it.</p></div></div></div></section></main>
<Footer />
      <ClientScripts names={["site","i18n-pages","notice","cta-bar","content"]} />
    </>
  );
}
