import type { APIRoute } from 'astro';
import { locales, localePath } from '../i18n';
import { getArticles, getOriginal } from '../data/articles';
const pages = ['', 'kindergarten', 'school', 'pricing', 'admissions', 'admissions/book', 'admissions/ask', 'faq', 'documents', 'about', 'about/team', 'about/methodologies', 'about/programs', 'about/international', 'about/news', 'about/holidays'];
export const GET: APIRoute = ({ site }) => {
  const base = site?.origin ?? '';
  const urls = pages.flatMap((p) => locales.map((l) => `<url><loc>${base}${localePath(l, p)}</loc>${locales.map((x) => `<xhtml:link rel="alternate" hreflang="${x}" href="${base}${localePath(x, p)}"/>`).join('')}</url>`));
  // An article is written in one language, so only that language's address is listed.
  const articles = getArticles('lt').map(({ slug }) => `<url><loc>${base}${localePath(getOriginal(slug).textLang, `about/news/${slug}`)}</loc></url>`);
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${[...urls, ...articles].join('\n')}\n</urlset>\n`, { headers: { 'Content-Type': 'application/xml' } });
};
