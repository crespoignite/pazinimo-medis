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
    gsap.fromTo(
      el,
      { clipPath: 'circle(0% at 50% 55%)', scale: 1.06 },
      {
        clipPath: 'circle(140% at 50% 55%)',
        scale: 1,
        duration: 1.05,
        ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 82%', once: true },
        onComplete: () => gsap.set(el, { clipPath: 'none', clearProps: 'willChange,transform,scale' }),
      }
    );
  });
  ScrollTrigger.refresh();
}
