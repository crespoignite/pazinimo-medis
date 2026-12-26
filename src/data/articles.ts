// Single source of truth for the news list.
//
// Publishing contract (for the content engine and for humans):
//   Add one folder under src/articles/news/<slug>/ with:
//     lt.md  (required)  - Lithuanian version
//     en.md  (optional)  - English version; falls back to lt.md when absent
//   Frontmatter at the top of each .md:
//     ---
//     title: Article title in this language
//     date: 2026-12-18            # YYYY-MM-DD, controls ordering
//     image: /photos/news/foo.jpg # optional; a path in /public or a full URL
//     fit: contain                # optional; for posters and logos, so the picture is never cropped
//     ---
//   Body is markdown (## / ### headings, - lists, > quotes, **bold**, *italic*).
//
// Commit the file(s) to the website-v2 branch. Netlify rebuilds and the article
// appears automatically in Latest News (homepage) and the News section, newest first.
//
// news.json holds legacy articles that still live on the old site. Any entry here
// whose slug has no local folder is shown as an external link until it is migrated.
import { parseMd } from '../lib-md';
import news from './news.json';
import newsImages from './news-images.json';
import type { Lang } from '../i18n';

const files = import.meta.glob('../articles/news/*/*.md', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
const images = newsImages as Record<string, string>;
const legacy = news as { slug: string; title: string; date: string; url: string }[];

export interface Article {
  slug: string;
  title: string;
  date: string;
  image?: string;
  local: boolean;
  /** Posters and logos: show the whole picture, never crop it. */
  fit?: boolean;
  /** Set when the text is not in the page language. */
  textLang?: Lang;
  url?: string;
}

const localSlugs = [...new Set(Object.keys(files).map((k) => k.split('/').slice(-2)[0]))];

function meta(slug: string, lang: Lang): Record<string, string> {
  const raw = files[`../articles/news/${slug}/${lang}.md`] ?? files[`../articles/news/${slug}/lt.md`];
  return raw ? parseMd(raw).meta : {};
}

/** The full news list for a language: local articles plus legacy links, newest first. */
export function getArticles(lang: Lang): Article[] {
  const local: Article[] = localSlugs.map((slug) => {
    const m = meta(slug, lang);
    const old = legacy.find((n) => n.slug === slug);
    return {
      slug,
      title: m.title || old?.title || slug,
      date: m.date || old?.date || '',
      image: m.image || images[slug],
      local: true,
      fit: m.fit === 'contain',
      textLang: lang !== 'lt' && !files[`../articles/news/${slug}/${lang}.md`] ? 'lt' : undefined,
    };
  });
  const legacyOnly: Article[] = legacy
    .filter((n) => !localSlugs.includes(n.slug))
    .map((n) => ({ slug: n.slug, title: n.title, date: n.date, image: images[n.slug], local: false, url: n.url, textLang: lang !== 'lt' ? 'lt' as Lang : undefined }));
  // The same story can exist twice after the move from the old site. List it once.
  const seen = new Set<string>();
  return [...local, ...legacyOnly].filter((n) => !seen.has(n.title) && seen.add(n.title)).sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}
