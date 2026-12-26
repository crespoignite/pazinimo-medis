# Pažinimo medis website, version 3

Branch `website-v3`. It starts from `website-v2` and keeps every page, address, form field and CRM hook. The look, layout, motion and English copy are new.

## Concept
- **Idea:** the school's symbol is a tree's rings. The child stands at the core, the school grows in rings around them, and the ring opens.
- **Signature:** on the homepage the photo sits inside the real logo rings. As you scroll, that circle opens until the photo fills the screen.
- **Motion verb:** open like a ring. The same move drives the hero, the section reveals, the page change and every button.
- **At rest:** the rings turn slowly and the hero photo changes. Both stop with the pause button, off screen and under reduced motion.

## System
- **Colour:** navy `#0a1b5b`, cobalt `#0045b6`, sky `#2b8cfb`, violet `#785dd9`, teal `#00bfbf`, ice `#97bdfb` (Taktika identity, November 2026). Whole sections sit on solid colour. Kindergarten is teal, school is cobalt.
- **Contrast:** navy text on teal, always. White on sky only at heading size.
- **Type:** Athletics first in the stack, Hanken Grotesk until the licensed font files arrive (`public/fonts`).
- **Shape:** rectangles have square corners. Only rings, circles and pills are round.
- **Tags:** headlines sit on staggered blocks of sky, violet and teal (`.tags`).
- **Rings:** `RingMark.astro` draws the arcs of the logo itself, measured from `favicon.svg`. Do not draw other ring patterns.

## Homepage order
Who we are, where your child begins (kindergarten or school, then Vilnius or Kaunas), what we stand for, how we learn, how to join, voices, questions, news, closing.

## Photos
Originals live in `public/photos`. Run `npm run images` after adding one: it writes the WebP sizes and `src/data/images.json`.

## Text and photos
- All wording is the approved wording from `website-v2`. Design work never adds, drops or rewrites a line.
- Rings never sit behind running text.
- Only use photos that the approved site already used.
