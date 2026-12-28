// Single source of truth for the news list.
//
// Publishing contract (for the content engine and for humans):
//   Add one folder under src/articles/news/<slug>/ with ONE file, named after the language
//   the article was written in: lt.md or en.md. Articles are not translated. The same
//   original shows on the Lithuanian and the English side of the site.
//   (Earlier translations are kept, unused, in src/articles/translations/.)
//   Frontmatter at the top of the .md:
//     ---
//     title: Article title
//     date: 2026-12-18            # YYYY-MM-DD, controls ordering
//     image: /photos/news/foo.jpg # optional; a path in /public or a full URL
//     fit: contain                # optional; for posters and logos, so the picture is never cropped
//     hidden: true                # optional; takes the article off the site in both languages
//     ---
//   Body is markdown (## / ### headings, - lists, > quotes, **bold**, *italic*).
//
// Commit the file(s) to the website-v2 branch. Netlify rebuilds and the article
// appears automatically in Latest News (homepage) and the News section, newest first.
//
// news.json holds the titles and dates of the old site's articles. The old site is gone,
// so an entry with no local folder is not listed.
import { parseMd } from '../lib-md';
import news from './news.json';
import newsImages from './news-images.json';
import { localePath, type Lang } from '../i18n';

const files = import.meta.glob('../articles/news/*/*.md', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
const images = newsImages as Record<string, string>;
const legacy = news as { slug: string; title: string; date: string; url: string }[];

export interface Article {
  slug: string;
  title: string;
  date: string;
  image?: string;
  /** Posters and logos: show the whole picture, never crop it. */
  fit?: boolean;
  /** Set when the text is not in the page language. */
  textLang?: Lang;
}

/** An article in the language it was written in, whichever side of the site shows it. */
export function getOriginal(slug: string): { textLang: Lang; meta: Record<string, string>; html: string } {
  const textLang: Lang = files[`../articles/news/${slug}/lt.md`] ? 'lt' : 'en';
  return { textLang, ...parseMd(files[`../articles/news/${slug}/${textLang}.md`]) };
}

/** Slugs of every article that is on the site. */
export const articleSlugs = [...new Set(Object.keys(files).map((k) => k.split('/').slice(-2)[0]))]
  .filter((slug) => getOriginal(slug).meta.hidden !== 'true');

// Old-site pages that have a direct counterpart here.
const OLD_PAGES: Record<string, string> = {
  mokykla: 'school', darzelis: 'kindergarten', 'mokykla/apie-mus': 'about', 'mokykla/mokytojai': 'about/team', mokytojai: 'about/team',
  'mokykla/priemimas/kainos': 'pricing', 'mokykla/priemimas/susitikime-pokalbiui': 'admissions/book',
};

/** Point links to the old site at the same page here. Where there is none, keep the words and drop the link. */
export function relinkOldSite(html: string, lang: Lang): string {
  return html.replace(/<a href="https?:\/\/(?:old\.)?pazinimomedis\.lt\/([^"]+)"[^>]*>(.*?)<\/a>/g, (_, path: string, text: string) => {
    const key = path.replace(/#.*$/, '').replace(/\/$/, '');
    const to = OLD_PAGES[key] ?? (articleSlugs.includes(key) ? `about/news/${key}` : undefined);
    return to ? `<a href="${localePath(lang, to)}">${text}</a>` : text;
  });
}

/** The full news list for a language, newest first. */
export function getArticles(lang: Lang): Article[] {
  const list: Article[] = articleSlugs.map((slug) => {
    const { meta: m, textLang } = getOriginal(slug);
    const old = legacy.find((n) => n.slug === slug);
    return {
      slug,
      title: m.title || old?.title || slug,
      date: m.date || old?.date || '',
      // Pictures left on the old site no longer load, so treat them as missing.
      image: [m.image, images[slug]].find((x) => x && !x.includes('pazinimomedis.lt/wp-content')),
      fit: m.fit === 'contain',
      textLang: textLang !== lang ? textLang : undefined,
    };
  });
  // The same story can exist twice after the move from the old site. List it once.
  const seen = new Set<string>();
  return list.filter((n) => !seen.has(n.title) && seen.add(n.title)).sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}
