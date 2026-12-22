// ---- Settings: the offer removes itself from the page after 31 January 2027
const OFFER_ENDS = new Date('2027-02-01T00:00:00+02:00');

const $$ = (s, r = document) => [...r.querySelectorAll(s)], root = document.documentElement;
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
let lang = 'bg';
if (new Date() >= OFFER_ENDS) $$('[data-offer]').forEach(e => e.remove());

// ---- Text: headings split into lines, the statement into words
const lines = t => t.split('|').map((l, i) => { const it = l[0] === '*'; const x = (it ? l.slice(1, -1) : l).replace('~', '<br class="mb"> '); return `<span class="ln"><span style="--d:${i}">${it ? `<em>${x}</em>` : x}</span></span>`; }).join(' ');
// keep short words (и, с, е, на, a, to) on the same line as the word after them
const SHORT = new Set('и а с със в във е на до за от ти ни a an i the to of in on you we'.split(' '));
const bind = t => { const w = t.split(' '); return w.map((x, i) => x + (i === w.length - 1 ? '' : SHORT.has(x.toLowerCase()) || (/^\d{1,2}$/.test(x) && i < w.length - 2) || /^(януари|january)$/i.test(x) || i === w.length - 2 ? '\u00a0' : ' ')).join(''); };
const words = t => t.split(' ').map(w => `<span>${w}</span>`).join(' ');
const src = $$('[data-en]').map(e => ({ e, bg: e.dataset.bg || e.textContent, en: e.dataset.en }));
function render() {
  src.forEach(o => { const t = o[lang]; if (o.e.classList.contains('split')) { o.e.innerHTML = lines(t); o.e.setAttribute('aria-label', t.replace(/[|~]/g, ' ').replace(/\*/g, '')); } else if (o.e.classList.contains('light')) o.e.innerHTML = words(bind(t)); else o.e.textContent = o.e.closest('p,li') ? bind(t) : t; });
  root.lang = lang; const b = document.querySelector('.lang'); b.innerHTML = lang === 'bg' ? '<b>BG</b><span>EN</span>' : '<b>EN</b><span>BG</span>'; b.setAttribute('aria-label', lang === 'bg' ? 'Switch to English' : 'Превключи на български');
  lit = $$('.light span'); tick();
}
let lit = [];
document.querySelector('.lang').onclick = () => { lang = lang === 'bg' ? 'en' : 'bg'; render(); };

// ---- Scroll-linked motion
const nav = document.querySelector('.nav'), big = document.querySelector('.big'), light = document.querySelector('.light');
let last = 0; $$('.proj').forEach((p, i) => p.style.setProperty('--i', i));
// one update per frame: read every position first, then write
let queued = false; const queue = () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; tick(); }); } };
function tick() {
  const y = scrollY, vh = innerHeight; if (Math.abs(y - last) > 6) { nav.classList.toggle('up', y > last && y > 300); last = y; }
  const r = light.getBoundingClientRect(), p = clamp((vh * .82 - r.top) / (r.height + vh * .3)); lit.forEach((w, i) => w.classList.toggle('on', p * lit.length > i + .2));
  if (still) return;
  if (y < vh * 1.2) big.style.transform = `rotate(${y * .05}deg)`;
}
addEventListener('scroll', queue, { passive: true }); addEventListener('resize', queue);
render();
if (!still && window.Lenis) { const l = new Lenis({ duration: 1.15, anchors: true }); const f = t => { l.raf(t); requestAnimationFrame(f); }; requestAnimationFrame(f); }

// ---- Reveals
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .18 });
const go = () => $$('.split,.rise,.proj').forEach(e => io.observe(e)); still ? go() : setTimeout(go, 520);

// ---- Before / after
const phone = document.getElementById('phone'), range = phone.querySelector('input'); let touched = false;
const setX = v => phone.style.setProperty('--x', v + '%'); range.oninput = () => { touched = true; setX(range.value); };
new IntersectionObserver((es, o) => { if (es[0].isIntersecting && !still) { o.disconnect(); const t0 = performance.now(); (function f(t) { if (touched) return; const u = clamp((t - t0) / 2600), v = 50 + 34 * Math.sin(u * Math.PI * 2) * (1 - u * .3); setX(v); range.value = v; if (u < 1) requestAnimationFrame(f); })(t0); } }, { threshold: .6 }).observe(phone);
