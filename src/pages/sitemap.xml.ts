import type { APIRoute } from 'astro';
import { locales, localePath } from '../i18n';
import { getArticles } from '../data/articles';
const pages = ['', 'kindergarten', 'school', 'pricing', 'admissions', 'admissions/book', 'admissions/ask', 'faq', 'documents', 'about', 'about/team', 'about/methodologies', 'about/programs', 'about/international', 'about/news', 'about/holidays'];
export const GET: APIRoute = ({ site }) => {
  const base = site?.origin ?? '';
  const paths = [...pages, ...getArticles('lt').map((a) => `about/news/${a.slug}`)];
  const urls = paths.flatMap((p) => locales.map((l) => `<url><loc>${base}${localePath(l, p)}</loc>${locales.map((x) => `<xhtml:link rel="alternate" hreflang="${x}" href="${base}${localePath(x, p)}"/>`).join('')}</url>`));
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`, { headers: { 'Content-Type': 'application/xml' } });
};
