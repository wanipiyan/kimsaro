export default `
:root {
  color-scheme: light;
  --ink: #211b18;
  --paper: #f4eee3;
  --cream: #fcf7ee;
  --red: #a22e21;
  --line: #d8cab8;
  --muted: #65574b;
  --gutter: clamp(1rem, 5vw, 5rem);
  --serif: "Noto Serif TC", "Songti TC", "PMingLiU", serif;
}
* { box-sizing: border-box; }
html { scroll-padding-top: 7.5rem; }
body { margin: 0; background: var(--paper); color: var(--ink); font-family: system-ui, "Microsoft JhengHei", sans-serif; }
p { line-height: 1.85; }
a { color: inherit; text-decoration: none; }
a:focus-visible { outline: 2px solid currentColor; outline-offset: 4px; }
img { display: block; max-width: 100%; }
h1, h2, h3 { font-family: var(--serif); line-height: 1.22; margin: 0; }
h2 { font-size: clamp(2rem, 5vw, 4rem); }
h3 { font-size: clamp(1.25rem, 2.6vw, 1.8rem); }
.skip { position: fixed; top: .6rem; left: .6rem; z-index: 10; padding: .75rem; background: var(--cream); transform: translateY(-160%); }
.skip:focus { transform: none; }
.site-header {
  position: sticky; top: 0; z-index: 5; background: #211b18; color: var(--cream);
  display: grid; grid-template-columns: auto 1fr auto; gap: 1.5rem; align-items: center;
  padding: .65rem var(--gutter); border-bottom: 1px solid #ffffff26;
}
.brand { display: flex; align-items: center; gap: .65rem; min-width: 0; }
.brand img { width: 46px; height: auto; }
.brand span { font: 700 1.22rem var(--serif); letter-spacing: .13em; white-space: nowrap; }
.brand small { display: block; font: 600 .57rem system-ui; letter-spacing: .18em; margin-top: .2rem; }
.site-nav { display: flex; flex-wrap: wrap; justify-content: center; gap: clamp(.75rem, 3vw, 2.5rem); }
.site-nav a { display: grid; place-items: center; min-height: 44px; white-space: nowrap; font-size: .9rem; }
.site-nav a:hover { text-decoration: underline; text-underline-offset: .4em; }
.btn {
  display: inline-flex; align-items: center; justify-content: center; min-height: 46px;
  padding: .7rem clamp(.8rem, 2.5vw, 1.6rem); color: #fff; background: var(--red);
  border: 1px solid transparent; font-size: .9rem; font-weight: 650; letter-spacing: .045em;
  transition: background-color .2s, color .2s; text-align: center;
}
.btn:hover { background: #7a2218; }
.menu-outline { background: transparent; border-color: #fff9; }
.menu-outline:hover { background: var(--cream); color: var(--ink); }
.hero { position: relative; isolation: isolate; display: grid; align-items: end; min-height: clamp(36rem, 86svh, 58rem); background: var(--ink); color: var(--cream); overflow: hidden; }
.hero-media, .hero::after { position: absolute; inset: 0; width: 100%; height: 100%; }
.hero-media { z-index: -2; object-fit: cover; object-position: center 54%; }
.hero::after { content: ""; z-index: -1; background: linear-gradient(0deg, #140d0bee, transparent 88%), linear-gradient(90deg, #140d0bb8, transparent 78%); }
.hero-copy { width: min(100%, 90rem); margin-inline: auto; padding: 4rem var(--gutter) clamp(3rem, 9vw, 8rem); }
.hero-mark { width: clamp(4.2rem, 10vw, 7.5rem); margin-bottom: 1rem; }
.eyebrow { color: var(--red); font-size: .73rem; letter-spacing: .16em; font-weight: 800; margin-bottom: .8rem; }
.hero .eyebrow, .band .eyebrow { color: #ffc0a8; }
.hero h1 { font-size: clamp(2.7rem, 7vw, 6.2rem); font-weight: 700; overflow-wrap: anywhere; }
.hero p { font-size: clamp(.94rem, 2vw, 1.14rem); max-width: 34rem; }
.actions { display: flex; flex-wrap: wrap; gap: .65rem; margin-top: 1.4rem; }
section { width: min(100%, 85rem); margin-inline: auto; padding: clamp(3rem, 8vw, 7.25rem) var(--gutter); }
.experience { display: grid; grid-template-columns: 1fr 1fr .8fr; align-items: center; gap: clamp(1rem, 3vw, 3rem); }
.experience figure { margin: 0; min-width: 0; }
.photo-frame { display: block; overflow: hidden; background: #31241f; }
.photo-frame img { width: 100%; aspect-ratio: 4 / 5; object-fit: cover; object-position: center; transition: transform .7s cubic-bezier(.2,.7,.2,1); }
.experience figure:last-child { margin-top: 3rem; }
figcaption { color: var(--muted); font-size: .8rem; margin-top: .6rem; }
.text-link { display: inline-flex; align-items: center; min-height: 44px; color: var(--red); text-decoration: underline; text-underline-offset: .35em; }
.news-card { margin:0; flex:0 0 100%; min-width:0; scroll-snap-align:start; scroll-snap-stop:always; padding: clamp(1.25rem, 4vw, 2.5rem); background: var(--cream); border-top: 3px solid var(--red); overflow-wrap: anywhere; }
.news-card:has(.news-poster) { display:grid; grid-template-columns:minmax(0,1fr) minmax(0,1fr); gap:clamp(1.5rem,4vw,3rem); align-items:start; }
.news-poster { width:100%; height:auto; }
.news-copy { min-width:0; }
.news-track { display:flex; gap:1.5rem; overflow-x:auto; scroll-snap-type:x mandatory; align-items:flex-start; margin-top:1.5rem; overscroll-behavior-x:contain; }
.news-track:focus-visible { outline:2px solid var(--red); outline-offset:4px; }
.news-controls { display:flex; align-items:center; flex-wrap:wrap; gap:.5rem; margin-top:1rem; }
.news-controls[hidden] { display:none; }
.news-controls button { min-height:44px; min-width:44px; cursor:pointer; background:var(--cream); color:var(--red); border:1px solid var(--line); font:inherit; }
.news-controls button:focus-visible { outline:2px solid var(--red); outline-offset:2px; }
.news-dots { display:flex; flex-wrap:wrap; }
.news-dots button { border:0; background:transparent; display:grid; place-items:center; }
.news-dots span { width:10px; height:10px; border:1px solid var(--red); border-radius:50%; }
.news-dots button[aria-pressed=true] span { background:var(--red); }
.news-count { font-size:.85rem; color:var(--muted); }
@media(max-width:700px){.news-card:has(.news-poster){grid-template-columns:1fr}}
.news-card p { margin-bottom: 0; }
.menu { background: var(--cream); border-block: 1px solid var(--line); }
.menu-nav { display: flex; flex-wrap: wrap; gap: .55rem; margin-top: 1.4rem; }
.menu-nav a { display: inline-flex; align-items: center; min-height: 44px; border: 1px solid var(--line); padding-inline: .85rem; font-size: .88rem; }
.menu-nav a:hover { border-color: var(--red); color: var(--red); }
.menu section + section { border-top: 1px solid var(--line); }
.intro { margin-bottom: clamp(1.3rem, 4vw, 2.8rem); }
.grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: clamp(1rem, 3vw, 2.5rem); }
.set { background: var(--paper); padding: clamp(1.25rem, 4vw, 3rem); border-top: 3px solid var(--red); }
.set small { display: block; margin-bottom: .75rem; color: var(--muted); letter-spacing: .12em; }
.price { color: var(--red); font: 700 clamp(1.55rem, 4vw, 2.45rem) Georgia, serif; margin-top: .7rem; }
.set p, .dish { font-size: .94rem; line-height: 1.8; overflow-wrap: anywhere; }
hr { border: 0; border-top: 1px solid var(--line); }
.menu-group { border-top: 2px solid var(--red); padding-top: 1rem; }
.menu-group h3 { margin-bottom: .55rem; }
.dish { display: flex; justify-content: space-between; gap: .65rem; padding: .65rem 0; border-bottom: 1px solid var(--line); }
.dish span:last-child { flex: none; color: var(--red); font-variant-numeric: tabular-nums; }
.pricing { display: flex; flex-wrap: wrap; gap: .75rem; margin: 1.5rem 0 1rem; }
.pricing div { border: 1px solid var(--line); padding: .8rem clamp(.85rem, 3vw, 2rem); flex: 0 1 auto; }
.pricing b { display: block; color: var(--red); font: 700 clamp(1.35rem, 4vw, 2.15rem) Georgia, serif; margin-top: .2rem; }
.note { color: var(--muted); font-size: .88rem; }
.band { background: var(--ink); color: var(--cream); }
.band .note { color: #e1d1bd; }
footer { background: var(--ink); color: #e1d1bd; text-align: center; padding: 2rem var(--gutter); border-top: 1px solid #fff3; font-size: .8rem; letter-spacing: .08em; }
.brand-strip { width: min(19rem, 100%); margin: 0 auto 1rem; }
.booking-mobile { display: none; }
@media (max-width: 700px) {
  html { scroll-padding-top: 7rem; }
  body { padding-bottom: calc(3.9rem + env(safe-area-inset-bottom)); }
  .site-header { grid-template-columns: 1fr; gap: 0; padding-block: .45rem 0; }
  .brand img { width: 37px; }
  .site-nav { justify-content: space-between; gap: .15rem; }
  .site-nav a { font-size: clamp(.7rem, 3vw, .81rem); }
  .nav-book { display: none; }
  .hero { min-height: clamp(31rem, 76svh, 43rem); }
  .hero-copy { padding-bottom: 2.25rem; }
  .hero-media { object-position: 53% center; }
  .experience { grid-template-columns: repeat(2, minmax(0,1fr)); }
  .experience-copy { grid-column: 1 / -1; }
  .experience figure:last-child { margin-top: 0; }
  .grid { grid-template-columns: 1fr; }
  .booking-mobile { position: fixed; display: grid; place-items: center; inset: auto 0 0; z-index: 6; min-height: calc(3.4rem + env(safe-area-inset-bottom)); padding: .6rem 1rem calc(.6rem + env(safe-area-inset-bottom)); background: var(--red); color: #fff; font-weight: 700; letter-spacing: .1em; }
}
@media (hover: hover) and (prefers-reduced-motion: no-preference) {
  .photo-frame:hover img { transform: scale(1.055); }
}
@media (prefers-reduced-motion: no-preference) {
  html { scroll-behavior: smooth; }
  .hero-media { animation: hero-in 1.1s ease-out both; }
  .hero-copy { animation: rise .75s .05s ease-out both; }
  @supports (animation-timeline: view()) {
    .experience figure, .set, .menu-group {
      animation: rise ease-out both;
      animation-timeline: view();
      animation-range: entry 0% entry 65%;
    }
    .experience figure { animation-name: photo-in; }
  }
}
@keyframes hero-in { from { opacity: .4; transform: scale(1.035); } to { opacity: 1; transform: scale(1); } }
@keyframes rise { from { opacity: .7; transform: translateY(1rem); } to { opacity: 1; transform: translateY(0); } }
@keyframes photo-in { from { opacity: .7; clip-path: inset(4% 0 4%); } to { opacity: 1; clip-path: inset(0); } }
`;
