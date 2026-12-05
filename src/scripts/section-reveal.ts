// Circular "zoom into a circle" reveal: as each tagged section scrolls into frame, it is revealed
// through an expanding circle while settling from a slight zoom. Two thin rings that echo the logo
// ripple outward just ahead of the reveal circle. Scrubbed to scroll, so it tracks scroll speed.
// Off under reduced motion.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
gsap.registerPlugin(ScrollTrigger);

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const els = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));

if (!reduce && els.length) {
  const easeOut = (x: number) => 1 - Math.pow(1 - x, 2); // the rings lead the linear clip
  const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

  els.forEach((el) => {
    // A fixed overlay that tracks the section's box and holds the two herald rings. It lives on
    // <body> (not inside the section) so the section's clip-path does not clip the rings away.
    const layer = document.createElement('div');
    layer.className = 'reveal-rings';
    const r1 = document.createElement('i');
    const r2 = document.createElement('i');
    r1.className = 'rr';
    r2.className = 'rr';
    layer.append(r1, r2);
    document.body.appendChild(layer);

    const sizeRing = (ring: HTMLElement, q: number, diag: number) => {
      const d = easeOut(clamp01(q)) * diag * 1.24; // diameter; 0.62 * diag radius reaches the corners
      ring.style.width = `${d}px`;
      ring.style.height = `${d}px`;
      ring.style.opacity = String(0.5 * Math.sin(Math.PI * clamp01(q))); // ripple in then out
    };

    gsap.set(el, { transformOrigin: '50% 55%', willChange: 'clip-path, transform' });
    gsap.fromTo(
      el,
      { clipPath: 'circle(0% at 50% 55%)', scale: 1.06 },
      {
        clipPath: 'circle(140% at 50% 55%)',
        scale: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: el,
          start: 'top 92%',
          end: 'top 38%',
          scrub: 0.6,
          onUpdate: (self) => {
            const p = self.progress;
            if (p <= 0 || p >= 1) { layer.style.opacity = '0'; return; }
            const b = el.getBoundingClientRect();
            layer.style.opacity = '1';
            layer.style.left = `${b.left}px`;
            layer.style.top = `${b.top}px`;
            layer.style.width = `${b.width}px`;
            layer.style.height = `${b.height}px`;
            const diag = Math.hypot(b.width, b.height);
            sizeRing(r1, p, diag);          // leading ring
            sizeRing(r2, (p - 0.12) / 0.88, diag); // second ring, a step behind
          },
        },
      }
    );
  });
  ScrollTrigger.refresh();
}
