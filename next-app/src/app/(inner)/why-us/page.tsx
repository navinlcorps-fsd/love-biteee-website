// Ported from the old static page why-us.html (/why-us). Markup, text and classes are unchanged.
import { Sprite, SkipLink } from '@/components/Chrome';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { ClientScripts } from '@/components/ClientScripts';

export default function Page() {
  return (
    <>
      <title>{"Why Love biteee: Indian food, your habits, safety first"}</title>
      <meta name="description" content="How Love biteee builds plans: calculated in code, Indian foods you choose, your region, and a doctor reviews for health conditions and allergies." />
      <link rel="canonical" href="https://lovebiteee.com/why-us" />
      <meta name="robots" content="index,follow,max-image-preview:large" />
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content="Love biteee" />
      <meta property="og:locale" content="en_IN" />
      <meta property="og:title" content="Why Love biteee: Indian food, your habits, safety first" />
      <meta property="og:description" content="How Love biteee builds plans: calculated in code, Indian foods you choose, your region, and a doctor reviews for health conditions and allergies." />
      <meta property="og:url" content="https://lovebiteee.com/why-us" />
      <meta property="og:image" content="https://lovebiteee.com/og-logo.png" />
      <meta name="twitter:card" content="summary_large_image" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: "{\"@context\":\"https://schema.org\",\"@type\":\"WebPage\",\"name\":\"Why Love biteee: Indian food, your habits, safety first\",\"url\":\"https://lovebiteee.com/why-us\",\"description\":\"How Love biteee builds plans: calculated in code, Indian foods you choose, your region, and a doctor reviews for health conditions and allergies.\",\"inLanguage\":\"en-IN\",\"dateModified\":\"2026-12-09\",\"isPartOf\":{\"@type\":\"WebSite\",\"name\":\"Love biteee\",\"url\":\"https://lovebiteee.com/\"}}" }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: "{\"@context\":\"https://schema.org\",\"@type\":\"BreadcrumbList\",\"itemListElement\":[{\"@type\":\"ListItem\",\"position\":1,\"name\":\"Home\",\"item\":\"https://lovebiteee.com/\"},{\"@type\":\"ListItem\",\"position\":2,\"name\":\"Why us\",\"item\":\"https://lovebiteee.com/why-us\"}]}" }} />
<Sprite />
<SkipLink />
<Header />
<main id="top"><section className="ph "><div className="wrap"><h1>A diet plan that fits your life, not the other way round</h1><p>Built from Indian food, your habits and your safety. Calculated in code, checked by people where it matters.</p><a className="btn" href="/create-plan"><span>Create my plan</span></a></div><svg className="lf lf1" aria-hidden="true"><use href="#lf"></use></svg><svg className="lf lf2" aria-hidden="true"><use href="#lf"></use></svg></section><section className="sec"><div className="wrap "><figure className="pimg"><img className="heroref" src="media/hero-ref.webp" alt="South Indian dosa and idli beside a North Indian roti and sabzi plate" width="523" height="405" loading="lazy" decoding="async" /></figure><h2><span>What matters to us</span></h2><div className="cards"><div className="card"><i>1</i><h3>Fits your pocket</h3><p>We lean on affordable protein like eggs, dal, soya and curd, and show the estimated cost of every day.</p></div><div className="card"><i>2</i><h3>Eats like home</h3><p>Idli, dosa, millets, sambar and poriyal. Choose from 81 Indian foods, and swap any item in your plan in one tap.</p></div><div className="card"><i>3</i><h3>Calculated, not guessed</h3><p>Your calories and protein come from a standard formula worked out in code from your body and goal. The AI only suggests dish names and tips, so the numbers are the same every time.</p></div><div className="card"><i>4</i><h3>Safe by design</h3><p>Health conditions, allergies, pregnancy and very high or low BMI are reviewed by a doctor before your plan is sent. We never go below a calorie floor.</p></div><div className="card"><i>5</i><h3>Private by default</h3><p>Only anonymous details, such as food names, your goal and language, go to the AI model. Your name, phone and email stay with us.</p></div><div className="card"><i>6</i><h3>No calls, no renewals</h3><p>Pay once per plan. Nobody phones you, and nothing renews on its own.</p></div></div></div></section></main>
<Footer />
      <ClientScripts names={["site","i18n-pages","notice","cta-bar","content"]} />
    </>
  );
}
