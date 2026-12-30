// All motion on the site. One clock (GSAP), one idea: things open like a ring.
// Without JavaScript or with reduced motion every page is complete and still.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
gsap.registerPlugin(ScrollTrigger);

const motion = document.documentElement.classList.contains('mo');
const $$ = <T extends HTMLElement>(q: string, r: ParentNode = document) => [...r.querySelectorAll<T>(q)];
const fine = matchMedia('(hover: hover) and (pointer: fine)');

// Buttons fill with a circle that grows from the pointer.
document.addEventListener('pointerover', (e) => {
  const b = (e.target as Element).closest?.('.btn') as HTMLElement | null;
  if (!b) return;
  const r = b.getBoundingClientRect();
  b.style.setProperty('--x', `${e.clientX - r.left}px`);
  b.style.setProperty('--y', `${e.clientY - r.top}px`);
});

// Rings turn only while they are on screen.
const seen = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle('live', e.isIntersecting)), { rootMargin: '10%' });
$$('.ringmark').forEach((r) => seen.observe(r));

// ---- Opening: changing photos, and the circle that opens to the full screen
$$('[data-rh]').forEach((root) => {
  const slides = $$('.rh-slide', root);
  const btn = root.querySelector<HTMLButtonElement>('[data-pause]');
  const load = (s?: HTMLElement) => {
    const im = s?.querySelector('img');
    if (im?.dataset.set) { im.srcset = im.dataset.set; im.src = im.dataset.src!; delete im.dataset.set; }
  };
  let i = 0;
  let playing = motion;
  const go = async (n: number) => {
    const next = slides[n];
    load(next);
    try { await next.querySelector('img')!.decode(); } catch { return; }
    slides.forEach((s, k) => { s.dataset.on = String(k === n); k === n ? s.removeAttribute('aria-hidden') : s.setAttribute('aria-hidden', 'true'); });
    root.dataset.tone = String(n % 3);
    i = n;
    load(slides[(n + 1) % slides.length]);
  };
  if (slides.length > 1) {
    // A new photo every 3 seconds, in the circle and at full screen, while the opening is in view.
    let inView = true;
    new IntersectionObserver(([e]) => { inView = e.isIntersecting; }).observe(root);
    const tick = () => { if (playing && inView && !document.hidden) go((i + 1) % slides.length); };
    let timer = setInterval(tick, 3000);
    addEventListener('load', () => load(slides[1]));
    const label = () => { if (!btn) return; btn.setAttribute('aria-label', btn.dataset[playing ? 'lPause' : 'lPlay']!); btn.dataset.state = playing ? 'on' : 'off'; root.classList.toggle('still', !playing); };
    btn?.addEventListener('click', () => { playing = !playing; label(); if (playing) { clearInterval(timer); tick(); timer = setInterval(tick, 3000); } });
    label();
  }
  if (motion && root.classList.contains('rh-open')) {
    const stage = root.querySelector<HTMLElement>('.rh-pin')!;
    const copy = root.querySelector<HTMLElement>('.rh-copy')!;
    const after = root.querySelector<HTMLElement>('.rh-after');
    const st = { p: 0 };
    // On short screens the opening is taller than the window: scroll to its end first, then pin and open the photo.
    const extra = () => {
      const top = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--head-h')) || 0;
      return Math.max(0, stage.offsetHeight + top - innerHeight);
    };
    const measure = () => root.style.setProperty('--extra', `${extra()}px`);
    measure();
    ScrollTrigger.addEventListener('refreshInit', measure);
    gsap.to(st, {
      p: 1, ease: 'none',
      scrollTrigger: { trigger: root, start: () => `top+=${extra()} top`, end: 'bottom bottom', scrub: 0.5, invalidateOnRefresh: true },
      onUpdate: () => {
        stage.style.setProperty('--p', st.p.toFixed(4));
        copy.toggleAttribute('inert', st.p > 0.45);
        after?.toggleAttribute('inert', st.p < 0.6);
      },
    });
  }
});

// ---- Section reveal: each tagged section opens as a circle, with two thin rings travelling ahead of it
if (motion) {
  $$('[data-reveal]').forEach((el) => {
    const layer = document.createElement('div');
    layer.className = 'reveal-rings';
    layer.innerHTML = '<i class="rr"></i><i class="rr"></i>';
    document.body.append(layer);
    const rings = $$('.rr', layer);
    const size = (ring: HTMLElement, q: number, d: number) => {
      const k = Math.min(1, Math.max(0, q));
      gsap.set(ring, { width: d, height: d, xPercent: -50, yPercent: -50, scale: (1 - (1 - k) ** 2) * 1.24, opacity: 0.5 * Math.sin(Math.PI * k) });
    };
    gsap.fromTo(el, { clipPath: 'circle(0% at 50% 40vh)' }, {
      clipPath: 'circle(150% at 50% 40vh)', ease: 'power1.in',
      scrollTrigger: {
        trigger: el, start: 'top 98%', end: 'top 60%', scrub: 0.5,
        onUpdate: ({ progress: p }) => {
          el.style.setProperty('--rv', p.toFixed(3));
          if (p <= 0 || p >= 1) { layer.style.opacity = '0'; return; }
          const b = el.getBoundingClientRect();
          Object.assign(layer.style, { opacity: '1', left: `${b.left}px`, top: `${b.top}px`, width: `${b.width}px`, height: `${Math.min(b.height, innerHeight * 1.2)}px` });
          const d = Math.hypot(b.width, Math.min(b.height, innerHeight));
          size(rings[0], p, d);
          size(rings[1], (p - 0.12) / 0.88, d);
        },
      },
      onComplete: () => gsap.set(el, { clearProps: 'clipPath' }),
    });
  });
}

// ---- One open at a time: value rows and photo panels
const accordion = (root: HTMLElement, items: HTMLElement[]) => {
  const open = (it: HTMLElement) => items.forEach((x) => {
    x.dataset.open = String(x === it);
    x.querySelector('button')!.setAttribute('aria-expanded', String(x === it));
  });
  items.forEach((it) => {
    const b = it.querySelector('button')!;
    if (fine.matches) {
      it.addEventListener('mouseenter', () => open(it));
      b.addEventListener('focus', () => { if (b.matches(':focus-visible')) open(it); });
    }
    b.addEventListener('click', () => open(it));
  });
};
$$('[data-values]').forEach((r) => {
  const rows = $$('.vr', r);
  accordion(r, rows);
  // The bars keep one height, so each text gets the length it needs, up to the edge of the page.
  const fit = () => rows.forEach((v) => {
    const room = r.clientWidth - parseFloat(getComputedStyle(v).marginLeft) - v.querySelector<HTMLElement>('.vr-h')!.offsetWidth;
    v.style.setProperty('--vw', `${Math.floor(Math.min(room, 640))}px`);
  });
  new ResizeObserver(fit).observe(r);
  document.fonts.ready.then(fit);
});
$$('[data-pacc]').forEach((r) => accordion(r, $$('.pc', r)));

// ---- Tabs (voices)
$$('[data-tabset]').forEach((bar) => {
  const tabs = $$<HTMLButtonElement>('[role=tab]', bar);
  const panels = $$(`[data-panel-of="${bar.dataset.tabset}"]`);
  const show = (k: string) => {
    tabs.forEach((t) => { const on = t.dataset.tabFor === k; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; });
    panels.forEach((p) => { p.hidden = p.dataset.key !== k; });
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => show(t.dataset.tabFor!));
    t.addEventListener('keydown', (e) => {
      const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!d) return;
      e.preventDefault();
      const n = tabs[(i + d + tabs.length) % tabs.length];
      show(n.dataset.tabFor!); n.focus();
    });
  });
  show(tabs[0].dataset.tabFor!);
});

// ---- "A day in kindergarten" and the school stages: the cards rise into place one after another
$$('[data-stagecards] .card').forEach((c, i) => {
  if (!motion) { c.classList.add('in'); return; }
  c.style.transitionDelay = `${i * 90}ms`;
  const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { c.classList.add('in'); io.disconnect(); } }, { threshold: 0.2 });
  io.observe(c);
});

