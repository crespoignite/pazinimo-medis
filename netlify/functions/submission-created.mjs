// Pushes every verified Netlify form submission into Pipedrive.
//
// Netlify invokes this function automatically on the "submission-created"
// event, once per confirmed (non-spam) submission from the Ask and Book
// forms. No front-end change is needed: the branded forms keep posting to
// Netlify Forms, and this runs behind them.
//
// For each submission it creates a Person (API v2) and a Lead (API v1),
// then attaches a Note (API v1) holding the full context: stage, city,
// child, preferred visit day and time, the message, the source form and
// every UTM value. Pipedrive has no v2 Leads or Notes endpoint yet, so
// those stay on v1, which remains supported.
//
// Required Netlify environment variable (Site settings -> Environment):
//   PIPEDRIVE_API_TOKEN  the personal API token
// Optional:
//   PIPEDRIVE_DOMAIN     company subdomain (e.g. "pazinimomedis"). The
//                        generic api.pipedrive.com host is used if unset.
//   LEAD_OWNER_ID        numeric user id to own each lead (otherwise the
//                        token's own user)

const TOKEN = process.env.PIPEDRIVE_API_TOKEN;
const DOMAIN = process.env.PIPEDRIVE_DOMAIN;
const OWNER_ID = process.env.LEAD_OWNER_ID;
const HOST = DOMAIN ? `${DOMAIN}.pipedrive.com` : 'api.pipedrive.com';

// Ask form.
const STAGE = { kindergarten: 'Kindergarten', school: 'School', unsure: 'Not sure yet' };
const CITY = { vilnius: 'Vilnius', kaunas: 'Kaunas' };
// Book form (matches the Pipedrive registration form).
const LEVEL = {
  ikimokyklinis: 'Preschool (kindergarten)',
  priesmokyklinis: 'Pre-primary (year 0)',
  pradinis: 'Primary (years 1-4)',
  progimnazinis: 'Pre-gymnasium (years 5-8)',
  gimnazinis: 'Gymnasium (years 9-12)',
};
const BRANCH = {
  kalinausko: 'Kalinausko g. 13, Vilnius',
  ozo: 'Ozo g. 37, Vilnius',
  pievu: 'Pievų g. 4, Vilnius',
  vilties: 'Vilties g. 2, Kaunas',
};
const MEETING = { in_person: 'In person', remote: 'Remote' };

function base(version) {
  // Pipedrive v1 lives at /v1; only v2 uses the /api/v2 prefix.
  return version === 'v2' ? `https://${HOST}/api/v2` : `https://${HOST}/v1`;
}

async function pd(version, path, body, method = 'POST') {
  const url = `${base(version)}${path}?api_token=${encodeURIComponent(TOKEN)}`;
  const res = await fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || json.success === false) {
    const detail = json.error || json.message || `HTTP ${res.status}`;
    throw new Error(`Pipedrive ${version} ${method} ${path} failed: ${detail}`);
  }
  return json.data;
}

// --- Tracking custom fields on the Person ---------------------------------
// The school creates these fields in Pipedrive (utm_source, utm_medium,
// utm_campaign, ga_client_id, landing_page, referrer, marketing_consent) and
// the website fills them here. Fields are resolved by name, so a field renamed
// to "UTM Source" still matches. The map is fetched once per warm function.
const norm = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
let fieldCache = null;
async function personFieldMap() {
  if (fieldCache) return fieldCache;
  const fields = await pd('v1', '/personFields', undefined, 'GET');
  const map = {};
  for (const f of fields || []) {
    if (f && f.name && f.key) map[norm(f.name)] = { key: f.key, type: f.field_type, options: f.options || [] };
  }
  fieldCache = map;
  return map;
}
// Yes/No text to the option id of a single-option field.
const optionId = (field, label) => {
  const want = norm(label);
  const o = (field.options || []).find((x) => norm(x.label) === want);
  return o ? o.id : null;
};
// Builds { fieldKey: value } for the tracking fields that exist and have a value.
async function trackingCustomFields(data) {
  const map = await personFieldMap();
  const out = {};
  const text = {
    utm_source: data.utm_source, utm_medium: data.utm_medium, utm_campaign: data.utm_campaign,
    ga_client_id: data.ga_client_id, landing_page: data.landing_page, referrer: data.referrer,
  };
  for (const [name, value] of Object.entries(text)) {
    const f = map[norm(name)];
    const v = (value || '').trim();
    if (f && v) out[f.key] = v;
  }
  const consentField = map[norm('marketing_consent')];
  if (consentField && data.marketing_consent) {
    const isEnum = consentField.type === 'enum' || consentField.type === 'set';
    const v = isEnum ? optionId(consentField, data.marketing_consent) : data.marketing_consent;
    if (v != null && v !== '') out[consentField.key] = v;
  }
  return out;
}

export default async (req) => {
  if (!TOKEN) {
    console.error('Missing PIPEDRIVE_API_TOKEN');
    return new Response('Pipedrive not configured', { status: 500 });
  }

  let data = {};
  try {
    const event = await req.json();
    data = event?.payload?.data || {};
  } catch {
    return new Response('Bad payload', { status: 400 });
  }

  const kind = data['form-name'] || data.source || 'enquiry';
  const name = (data.name || '').trim() || 'Website enquiry';
  const isBooking = kind === 'book';
  // Maps a comma-separated value (checkbox groups can hold several) to labels.
  const mapList = (raw, dict) => (raw || '').split(',').map((s) => s.trim()).filter(Boolean).map((s) => dict[s] || s).join(', ');
  // Ask uses city + kindergarten/school stage; Book uses campus + education stage.
  const placeLabel = isBooking
    ? mapList(data.campus, BRANCH)
    : (CITY[data.city] || data.city || '');
  const stageLabel = isBooking
    ? (LEVEL[data.stage] || data.stage || '')
    : (STAGE[data.stage] || data.stage || '');

  try {
    // 1. Person (API v2 — emails and phones are arrays of objects here)
    const person = await pd('v2', '/persons', {
      name,
      emails: data.email ? [{ value: data.email, primary: true, label: 'home' }] : [],
      phones: data.phone ? [{ value: data.phone, primary: true, label: 'mobile' }] : [],
    });

    // 1b. Tracking fields onto the Person (custom fields). Best-effort: a failure
    // here must not lose the lead, so it is caught and logged on its own.
    try {
      const cf = await trackingCustomFields(data);
      if (Object.keys(cf).length) await pd('v1', `/persons/${person.id}`, cf, 'PUT');
    } catch (e) {
      console.error('Pipedrive custom-field update failed:', e.message);
    }

    // 2. Lead
    const title = isBooking
      ? `Visit booking - ${name}${placeLabel ? ` (${placeLabel})` : ''}`
      : `Website enquiry - ${name}${placeLabel ? ` (${placeLabel})` : ''}`;
    const lead = await pd('v1', '/leads', {
      title,
      person_id: person.id,
      ...(OWNER_ID ? { owner_id: Number(OWNER_ID) } : {}),
    });

    // 3. Note with the full context
    const lines = [
      `Form: ${isBooking ? 'Book a visit' : 'Ask a question'} (${kind})`,
      isBooking && data.school_year && `School year: ${data.school_year}`,
      stageLabel && `${isBooking ? 'Education stage' : 'Stage'}: ${stageLabel}`,
      placeLabel && `${isBooking ? 'Campus' : 'City'}: ${placeLabel}`,
      isBooking && data.meeting && `Meeting: ${MEETING[data.meeting] || data.meeting}`,
      isBooking && data.contact_time && `Best time to reach: ${data.contact_time}`,
      !isBooking && data.child && `Child's age/grade: ${data.child}`,
      data.message && `Message: ${data.message}`,
      data.faq_topic && `FAQ topic: ${data.faq_topic}`,
      '',
      `Language: ${data.lang || ''}`,
      `Page: ${data.page || ''}`,
      data.ab_variant && `A/B variant: ${data.ab_variant}`,
      'Source:',
      `  utm_source: ${data.utm_source || '(none)'}`,
      `  utm_medium: ${data.utm_medium || '(none)'}`,
      `  utm_campaign: ${data.utm_campaign || '(none)'}`,
      `  utm_content: ${data.utm_content || '(none)'}`,
      `  utm_term: ${data.utm_term || '(none)'}`,
    ].filter((l) => l !== undefined && l !== false && l !== null);

    await pd('v1', '/notes', {
      content: lines.join('\n'),
      lead_id: lead.id,
    });

    console.log(`Pipedrive: created person ${person.id} and lead ${lead.id} (${kind})`);
    return new Response('ok', { status: 200 });
  } catch (err) {
    console.error(err.message);
    // 502 so the failure is visible in Netlify's function logs; the
    // submission itself is still safely stored in Netlify Forms.
    return new Response('Pipedrive sync failed', { status: 502 });
  }
};
