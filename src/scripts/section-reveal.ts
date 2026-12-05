// Circular "zoom into a circle" reveal: as each tagged section scrolls into frame, it is revealed
// through an expanding circle while settling from a slight zoom. Off under reduced motion.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
gsap.registerPlugin(ScrollTrigger);

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const els = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));

if (!reduce && els.length) {
  els.forEach((el) => {
    gsap.set(el, { transformOrigin: '50% 55%', willChange: 'clip-path, transform' });
    // Scrubbed: the reveal is tied to scroll position, so it tracks the scroll speed and
    // pauses when you stop. A longer start→end span makes the push slower and more deliberate.
    gsap.fromTo(
      el,
      { clipPath: 'circle(0% at 50% 55%)', scale: 1.06 },
      {
        clipPath: 'circle(140% at 50% 55%)',
        scale: 1,
        ease: 'none',
        scrollTrigger: { trigger: el, start: 'top 92%', end: 'top 38%', scrub: 0.6 },
      }
    );
  });
  ScrollTrigger.refresh();
}
