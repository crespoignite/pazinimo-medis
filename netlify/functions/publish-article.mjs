// Publishes a news article straight into the website.
//
// The content engine POSTs an approved article here as JSON. This function
// commits the markdown (and its image) to the website-v2 branch through the
// GitHub API, and Netlify rebuilds. The article then appears in Latest News
// and the News section. No WordPress involved.
//
// POST JSON body:
//   secret    required  must match PUBLISH_SECRET
//   title     required  article title
//   date      required  YYYY-MM-DD
//   body      required  article body in the site's markdown
//                       (## / ### headings, - lists, > quotes, **bold**,
//                        *italic*, [text](url), ![alt](url))
//   slug      optional  url slug; derived from the title when absent
//   imageUrl  optional  featured image; fetched and self-hosted
//   fit       optional  contain: show the whole image, never crop it (designed cards)
//   language  optional  lt (default) or en: the language the article is written in.
//                       Articles are not translated; the one text shows on both
//                       the Lithuanian and the English side of the site.
//
// Required Netlify environment variables (Site settings -> Environment):
//   GITHUB_TOKEN    a token with Contents read/write on crespoignite/pazinimo-medis
//   PUBLISH_SECRET  a shared secret the engine sends in the "secret" field
//
// Returns { ok: true, slug, url } on success.
// Repo target is configurable so the site can be handed to another GitHub owner
// without a code change: set GITHUB_OWNER / GITHUB_REPO / GITHUB_BRANCH in Netlify.
const OWNER = process.env.GITHUB_OWNER || 'crespoignite';
const REPO = process.env.GITHUB_REPO || 'pazinimo-medis';
const BRANCH = process.env.GITHUB_BRANCH || 'website-v2';
const GH = 'https://api.github.com';

const ghHeaders = (token) => ({
  Authorization: `Bearer ${token}`,
  'User-Agent': 'pzm-publish-article',
  Accept: 'application/vnd.github+json',
});

async function getSha(path, token) {
  const r = await fetch(`${GH}/repos/${OWNER}/${REPO}/contents/${path}?ref=${BRANCH}`, { headers: ghHeaders(token) });
  if (r.status === 200) return (await r.json()).sha;
  return null;
}

async function putFile(path, base64, message, token) {
  const sha = await getSha(path, token);
  const body = { message, content: base64, branch: BRANCH };
  if (sha) body.sha = sha;
  const r = await fetch(`${GH}/repos/${OWNER}/${REPO}/contents/${path}`, {
    method: 'PUT',
    headers: { ...ghHeaders(token), 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!r.ok) throw new Error(`GitHub ${path}: ${r.status} ${await r.text()}`);
  return r.json();
}

const slugify = (s) =>
  s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80);

const frontmatter = (title, date, imageLine) =>
  `---\ntitle: ${String(title).replace(/\n/g, ' ').trim()}\ndate: ${String(date).trim()}\n${imageLine}---\n\n`;

export default async (req) => {
  if (req.method !== 'POST') return new Response('Method not allowed', { status: 405 });
  const token = process.env.GITHUB_TOKEN;
  const secret = process.env.PUBLISH_SECRET;
  if (!token) return new Response('Server not configured', { status: 500 });

  let data;
  try { data = await req.json(); } catch { return new Response('Bad JSON', { status: 400 }); }
  if (!secret || data.secret !== secret) return new Response('Unauthorized', { status: 401 });

  const { title, date, body } = data;
  const lang = data.language || 'lt';
  if (!['lt', 'en'].includes(lang)) return new Response('Unknown language', { status: 400 });
  if (!title || !date || !body) return new Response('Missing title, date or body', { status: 400 });

  const slug = slugify(data.slug || title);
  if (!slug) return new Response('Could not derive slug', { status: 400 });

  try {
    // Featured image: fetch and self-host, so nothing depends on the source.
    let imageLine = '';
    if (data.imageUrl) {
      const ir = await fetch(data.imageUrl);
      if (ir.ok) {
        const buf = Buffer.from(await ir.arrayBuffer());
        await putFile(`public/photos/news/${slug}.jpg`, buf.toString('base64'), `Image for ${slug}`, token);
        imageLine = `image: /photos/news/${slug}.jpg\n${data.fit === 'contain' ? 'fit: contain\n' : ''}`;
      }
    }

    const md = frontmatter(title, date, imageLine) + String(body).trim() + '\n';
    await putFile(`src/articles/news/${slug}/${lang}.md`, Buffer.from(md).toString('base64'), `Publish article: ${slug}`, token);

    return new Response(JSON.stringify({ ok: true, slug, url: `/${lang}/about/news/${slug}/` }), {
      status: 200, headers: { 'Content-Type': 'application/json' },
    });
  } catch (e) {
    return new Response(JSON.stringify({ ok: false, error: String(e.message || e) }), {
      status: 502, headers: { 'Content-Type': 'application/json' },
    });
  }
};
