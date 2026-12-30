# Pažinimo medis website

Astro static site for Netlify. English and Lithuanian under /en/ and /lt/.

- `npm install`, `npm run dev`, `npm run build`
- `npm run i18n:report` shows UI strings still missing Lithuanian (they fall back to English)
- Floating button A/B test is paused (`AB_ACTIVE` in `src/scripts/site.js`). The button always reads "Book a visit".
- Search hiding: the `X-Robots-Tag` line in `netlify.toml` keeps this copy out of Google until pazinimomedis.lt points here. Delete it on that day.
- Default language: `defaultLang` in `src/i18n/index.ts` and the "/" redirect in `netlify.toml`. Currently `lt` (switched from `en`).
- Pipedrive: form submissions sync to Pipedrive directly via `netlify/functions/submission-created.mjs` (Person via API v2, Lead + Note via v1). No Make webhook needed. Set `PIPEDRIVE_API_TOKEN` in Netlify env vars (only required var; uses the generic `api.pipedrive.com` host). Optional: `PIPEDRIVE_DOMAIN` (company subdomain) and `LEAD_OWNER_ID`. Preview and branch deploys show the demo campaign banner (`PUBLIC_DEMO_BANNER`).
- Clubs data: edit `scripts/build-clubs.py`, then run `python3 scripts/build-clubs.py`.
- Content to confirm before launch: prices, class size (16 vs 16 to 18), proof source link, team, methodologies, prospectus file, photos, logo file, Lithuanian copy for general text.

## Running this site on its own accounts

The site needs one GitHub repository and one Netlify project. Nothing else is required to build it.

1. In Netlify choose "Add new project", then "Import an existing project", then GitHub, and pick this repository.
2. Production branch: `website-v2`. The build command and publish folder come from `netlify.toml`.
3. Add the variables below under Project configuration, Environment variables. Mark each one as secret.
4. Under Forms, turn on form detection, then trigger a new deploy. Without this the forms return a 404.
5. Send one test through "Ask a question" and "Book a visit", then check that both arrive in Pipedrive.

| Variable | Needed for | Where it comes from |
|---|---|---|
| `PIPEDRIVE_API_TOKEN` | Sending form entries to Pipedrive | Pipedrive, Personal preferences, API |
| `GITHUB_TOKEN` | Publishing articles automatically | GitHub fine-grained token, this repository only, Contents read and write |
| `PUBLISH_SECRET` | Protecting the publishing address | Any long random password |
| `GITHUB_OWNER` | Publishing articles automatically | The GitHub account name that owns this repository |
| `GITHUB_REPO` | Publishing articles automatically | Only if the repository is renamed (default `pazinimo-medis`) |

`GITHUB_TOKEN` expires on the date chosen when it is created. Put a reminder in the calendar to renew it.

Old WordPress addresses are redirected to the new pages in `public/_redirects`.
