import type { APIRoute } from 'astro';
// Pages stay out of search through the noindex settings in Layout.astro and netlify.toml until launch.
export const GET: APIRoute = ({ site }) => new Response(`User-agent: *\nAllow: /\n\nSitemap: ${site?.origin ?? ''}/sitemap.xml\n`);
