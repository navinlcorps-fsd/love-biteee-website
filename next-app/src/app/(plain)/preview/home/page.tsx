// Preview only: calm, spacious home page. Not linked anywhere, not indexed.
import { Sprite, SkipLink } from '@/components/Chrome';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { ClientScripts } from '@/components/ClientScripts';

export default function Page() {
  return (
    <>
      <title>{"Indian diet plans built around how you eat | Love biteee"}</title>
      <meta name="robots" content="noindex,nofollow" />
      <meta name="theme-color" content="#FDF6EB" />
      <link rel="icon" href="/favicon.ico?v=2" sizes="48x48" />
      <link rel="preload" href="/fonts/zalando-sans-400.woff2" as="font" type="font/woff2" crossOrigin="" />
      <link rel="stylesheet" href="/fonts.css" precedence="default" />
      <link rel="stylesheet" href="/home.css?v=45" precedence="default" />
      <link rel="stylesheet" href="/home1.css?v=8" precedence="default" />
      <Sprite />
      <SkipLink />
      <Header prefix="/" active="index" />
      <main id="top" className="h1p">
        <section className="h1-hero">
          <div className="h1-wrap h1-hgrid">
            <div className="h1-copy">
              <h1>Indian diet plans built around how you eat.</h1>
              <p className="h1-sub">A 7-day menu from the food you already cook, with the exact portion for every meal.</p>
              <a className="btn h1-herobtn" href="/create-plan">Build my plan</a>
              <p className="h1-note">One plan, ₹911. Pay once, no subscription.</p>
              <ul className="h1-chips"><li>Veg, vegan or non-veg</li><li>South and North Indian</li><li>Medical conditions and allergies</li></ul>
            </div>
            <div className="h1-photo" role="img" aria-label="Photo placeholder"><span>Your photo goes here</span></div>
          </div>
        </section>

        <section className="h1-sec">
          <div className="h1-wrap">
            <h2>Choose your goal</h2>
            <ul className="h1-goals">
              <li className="g1"><h3>Weight loss</h3><p>Lose weight without giving up idli, dosa or rice.</p><a href="/programs/weight-loss">See the program →</a></li>
              <li className="g2"><h3>Muscle gain</h3><p>Build muscle on dal, eggs and curd, not expensive powders.</p><a href="/programs/muscle-gain">See the program →</a></li>
              <li className="g3"><h3>Eat better</h3><p>Eat well every day, the way your kitchen already does.</p><a href="/programs/eat-better">See the program →</a></li>
              <li className="g4"><h3>PCOS or PCOD</h3><p>A calmer way to eat with PCOS, checked by a dietitian.</p><a href="/programs/pcos">See the program →</a></li>
              <li className="g5"><h3>Thyroid</h3><p>Eat well with a thyroid condition, without the food myths.</p><a href="/programs/thyroid">See the program →</a></li>
              <li className="g6"><h3>Diabetes</h3><p>Eat Indian food with diabetes, with fewer refined carbs.</p><a href="/programs/diabetes">See the program →</a></li>
            </ul>
          </div>
        </section>

        <section className="h1-sec">
          <div className="h1-wrap">
            <h2>How it works</h2>
            <ol className="h1-steps">
              <li><span>1</span><h3>Tell us about you</h3><p>Your body, your goal and any medical condition or allergy.</p></li>
              <li><span>2</span><h3>Tell us what you eat</h3><p>Pick the foods you already eat at home. Veg, vegan or non-veg.</p></li>
              <li><span>3</span><h3>Get your 7-day menu</h3><p>Exact portions for every meal, ready in your account.</p></li>
            </ol>
          </div>
        </section>

        <section className="h1-sec h1-tint">
          <div className="h1-wrap h1-price">
            <div>
              <h2>One plan. Pay once.</h2>
              <p className="h1-lead">₹911 for your 7-day menu. No subscription.</p>
              <ul>
                <li>A 7-day menu with the exact portion for every meal</li>
                <li>Your daily targets in your own dashboard</li>
                <li>South and North Indian options</li>
                <li>Plans for a medical condition or allergy are reviewed by a doctor before they are sent</li>
                <li>Changes are free for 7 days, then ₹99 each</li>
              </ul>
            </div>
            <div className="h1-cta">
              <a className="btn" href="/create-plan">Build my plan</a>
            </div>
          </div>
        </section>

        <section className="h1-sec">
          <div className="h1-wrap h1-faq">
            <h2>Questions</h2>
            <details><summary>How much does it cost?</summary><p>One plan is ₹911, paid once. There is no subscription.</p></details>
            <details><summary>Can I change my plan later?</summary><p>Changes are free for 7 days. After that each change is ₹99.</p></details>
            <details><summary>I have a medical condition or an allergy.</summary><p>Tell us in the form. Plans for a medical condition or allergy are reviewed by a doctor before they are sent.</p></details>
            <details><summary>What happens to my answers?</summary><p>They stay in your account. No ads, no tracking.</p></details>
          </div>
        </section>
      </main>
      <div className="h1-bar"><a className="btn" href="/create-plan">Build my plan</a></div>
      <Footer prefix="/" />
      <ClientScripts names={["menu", "notice"]} />
    </>
  );
}
