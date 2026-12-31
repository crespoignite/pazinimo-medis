// Consent, analytics, A/B test and lead forms. No tracking runs unless the visitor accepts.
const body = document.body;
const GA = body.dataset.ga;          // GA4 measurement id, G-XXXX
const ADS = body.dataset.ads;        // Google Ads tag, AW-XXXX
const ADS_LABEL = body.dataset.adsLabel; // Google Ads conversion label for a sent lead
const PIXEL = body.dataset.pixel;    // Meta (Facebook) Pixel id
const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch {} },
};
// The answer to the cookie message: 'yes' = everything, 'ads' = ads and visit source only, 'no' = necessary only.
// 'pzm_consent' was the answer to the older, analytics-only wording. A "no" given then still counts;
// a "yes" did not cover advertising, so those visitors are asked again.
const CONSENT_KEY = 'pzm_consent_ads';
let consent = store.get(CONSENT_KEY) || (store.get('pzm_consent') === 'no' ? 'no' : null);
const adsOk = () => consent === 'yes' || consent === 'ads'; // Google Ads, Meta Pixel and visit source
const statsOk = () => consent === 'yes';                    // Google Analytics

// ---- Visit source: where the visitor came from, so an enquiry in Pipedrive shows it.
const UTM = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];
const query = new URLSearchParams(location.search);
// The site that sent the visitor here, or '' for a direct visit or a move between our own pages.
function outsideReferrer() {
  try { return document.referrer && new URL(document.referrer).host !== location.host ? document.referrer : ''; } catch { return ''; }
}
const cameFrom = query.get('ref') || outsideReferrer();
// First page and referrer of this visit, kept for the session. Saved on the device, so only with consent.
function firstTouch() {
  if (!adsOk()) return;
  try {
    if (!sessionStorage.getItem('pzm_landing')) {
      sessionStorage.setItem('pzm_landing', location.pathname + location.search);
      sessionStorage.setItem('pzm_referrer', cameFrom);
    }
  } catch {}
}
// Until the visitor answers, nothing is saved: the campaign name and the sending site's name travel in the
// address of our own links instead. Click ids (gclid, fbclid) identify a person, so they are never passed on.
// Someone who chose "necessary only" is not followed this way either.
document.addEventListener('click', (e) => {
  if (consent) return;
  const a = e.target.closest('a[href]');
  if (!a || a.origin !== location.origin || (a.pathname === location.pathname && a.hash)) return;
  const u = new URL(a.href);
  UTM.forEach((k) => { if (query.get(k) && !u.searchParams.has(k)) u.searchParams.set(k, query.get(k)); });
  if (cameFrom) { try { u.searchParams.set('ref', cameFrom.includes('://') ? new URL(cameFrom).host : cameFrom); } catch {} }
  if (u.href !== a.href) a.href = u.href;
}, true);
firstTouch();

// GA4 client id from the _ga cookie (GA1.1.<id1>.<id2> -> "<id1>.<id2>").
// Present only after analytics consent, which is what links a lead to its GA journey.
function gaClientId() {
  const m = document.cookie.match(/(?:^|;\s*)_ga=GA\d\.\d\.(\d+\.\d+)/);
  return m ? m[1] : '';
}

// Loads Google Ads and the Meta Pixel, plus GA4 when the visitor accepted everything. Runs once, only after consent.
function loadTags() {
  if (window.__tagsLoaded) return;
  window.__tagsLoaded = true;

  // Google tag (gtag.js) drives both GA4 and Google Ads.
  const ga = statsOk() && GA;
  if (ga || ADS) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    const s = document.createElement('script');
    s.async = true; s.src = `https://www.googletagmanager.com/gtag/js?id=${ga || ADS}`;
    document.head.appendChild(s);
    // Consent mode: tell Google the visitor said yes. It needs these signals to use data from the EEA for ads.
    const all = (v) => ({ ad_storage: v, ad_user_data: v, ad_personalization: v, analytics_storage: v });
    gtag('consent', 'default', all('denied'));
    gtag('consent', 'update', { ...all('granted'), analytics_storage: ga ? 'granted' : 'denied' });
    gtag('js', new Date());
    if (ga) gtag('config', GA, { anonymize_ip: true });
    if (ADS) gtag('config', ADS);
  }

  // Meta Pixel.
  if (PIXEL) {
    !function (f, b, e, v, n, t, s) {
      if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
      if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = [];
      t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
    }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    window.fbq('init', PIXEL);
    window.fbq('track', 'PageView');
  }
}
function track(name, params = {}) {
  if (!adsOk()) return;
  if (statsOk() && GA && window.gtag) window.gtag('event', name, { lang: body.dataset.lang, ...params });
  // A sent lead form is the conversion. Report it to Meta and Google Ads.
  if (name === 'form_sent') {
    if (PIXEL && window.fbq) window.fbq('track', 'Lead', { content_name: params.form || '' });
    if (ADS && ADS_LABEL && window.gtag) window.gtag('event', 'conversion', { send_to: `${ADS}/${ADS_LABEL}` });
  }
}

// ---- A/B test: floating button. A = Book a visit, B = Ask us a question. Assigned only with consent.
// Paused: the button always reads "Book a visit". Set AB_ACTIVE to true to run the test again.
const AB_ACTIVE = false;
function variant() {
  if (!AB_ACTIVE || consent !== 'yes') return 'A';
  let v = store.get('pzm_ab_float');
  if (v !== 'A' && v !== 'B') { v = Math.random() < 0.5 ? 'A' : 'B'; store.set('pzm_ab_float', v); }
  return v;
}
function applyVariant() {
  const v = variant();
  const btn = document.getElementById('float-book');
  if (btn && v === 'B') { btn.href = btn.dataset.hrefB; btn.textContent = btn.dataset.labelB; }
  document.querySelectorAll('input[name="ab_variant"]').forEach((i) => (i.value = AB_ACTIVE && consent === 'yes' ? v : ''));
  if (AB_ACTIVE && consent === 'yes' && window.gtag) {
    window.gtag('set', 'user_properties', { float_variant: v });
    window.gtag('event', 'ab_exposure', { experiment: 'float_button', variant: v });
  }
  return v;
}

function init() {
  if (adsOk()) loadTags();
  applyVariant();
}
const bar = document.getElementById('consent');
if (bar && !adsOk() && consent !== 'no') bar.hidden = false;
// The floating booking button sits above the cookie bar, whatever height the bar has.
if (bar) new ResizeObserver(() => document.documentElement.style.setProperty('--bar', `${bar.offsetHeight}px`)).observe(bar);
bar?.addEventListener('click', (e) => {
  const b = e.target.closest('[data-consent]'); if (!b) return;
  const before = consent;
  consent = b.dataset.consent; store.set(CONSENT_KEY, consent); bar.hidden = true;
  // A changed answer: clear what the old one allowed and start the page again without it.
  if (before && before !== consent) { if (before !== 'no') clearTracking(); location.reload(); return; }
  if (adsOk()) { firstTouch(); loadTags(); applyVariant(); }
  document.dispatchEvent(new Event('consentchange'));
});
// The footer link opens the message again, so an answer can be changed at any time.
document.querySelectorAll('[data-consent-open]').forEach((b) => b.addEventListener('click', () => {
  bar.hidden = false; bar.querySelector('button').focus();
}));
function clearTracking() {
  try { ['pzm_landing', 'pzm_referrer'].forEach((k) => sessionStorage.removeItem(k)); } catch {}
  const root = location.hostname.split('.').slice(-2).join('.');
  document.cookie.split(';').map((c) => c.split('=')[0].trim()).filter((n) => /^(_ga|_gid|_gcl|_fbp|_fbc)/.test(n))
    .forEach((n) => ['', `;domain=${location.hostname}`, `;domain=.${root}`].forEach((d) => { document.cookie = `${n}=;path=/;max-age=0${d}`; }));
}
init();

document.addEventListener('click', (e) => {
  const a = e.target.closest('[data-cta]'); if (!a) return;
  const extra = a.id === 'float-book' ? { variant: variant() } : {};
  track('cta_click', { cta: a.dataset.cta, href: a.getAttribute('href'), ...extra });
});

// ---- Lead forms (Netlify Forms)
document.querySelectorAll('form[data-lead]').forEach((form) => {
  const q = new URLSearchParams(location.search);
  const set = (n, v) => { const i = form.querySelector(`[name="${n}"]`); if (i && v) i.value = v; };
  set('lang', body.dataset.lang); set('page', location.pathname);
  const topic = q.get('q'); if (topic) { const m = form.querySelector('textarea'); if (m && !m.value) m.dataset.topic = topic; set('faq_topic', topic); }

  // Checkbox groups (school year, campus) write their checked values into a hidden field.
  const groups = form.querySelectorAll('fieldset[data-cbgroup]');
  const syncGroups = () => groups.forEach((fs) => {
    const hid = form.querySelector(`input[type="hidden"][name="${fs.dataset.cbgroup}"]`);
    if (hid) hid.value = [...fs.querySelectorAll('input[type="checkbox"]:checked')].map((c) => c.value).join(', ');
  });

  // Phone: combine the country dial code with the number into the hidden phone field.
  const cc = form.querySelector('.cc');
  const num = form.querySelector('.phone-num');
  const phoneHidden = form.querySelector('input[type="hidden"][name="phone"]');
  const syncPhone = () => { if (phoneHidden) phoneHidden.value = num && num.value.trim() ? `${cc ? cc.value + ' ' : ''}${num.value.trim()}` : ''; };

  // Tracking fields that fill the Pipedrive custom fields: first-touch landing page
  // and referrer, the GA client id, and the marketing-consent record. setField writes
  // even an empty value, so "No" consent and a direct (no-referrer) visit are recorded.
  const setField = (n, v) => { const i = form.querySelector(`input[type="hidden"][name="${n}"]`); if (i) i.value = v; };
  const syncTracking = () => {
    let landing = '', from = '';
    if (adsOk()) try { landing = sessionStorage.getItem('pzm_landing') || ''; from = sessionStorage.getItem('pzm_referrer') || ''; } catch {}
    setField('landing_page', landing);
    setField('referrer', from || cameFrom);
    // Campaign tags: from this page's address, or from the first page of the visit.
    const first = new URLSearchParams(landing.split('?')[1] || '');
    UTM.forEach((k) => setField(k, query.get(k) || first.get(k) || ''));
    setField('marketing_consent', adsOk() ? 'Yes' : consent === 'no' ? 'No' : '');
    setField('ga_client_id', consent === 'yes' ? gaClientId() : '');
  };

  // A family that chose Kaunas on another page finds that campus already ticked.
  let city = '';
  try { city = sessionStorage.getItem('pzm_city') || ''; } catch {}
  if (city === 'kaunas') { const c = form.querySelector('[data-cbgroup="campus"] input[value="vilties"]'); if (c) c.checked = true; }

  const syncAll = () => { syncGroups(); syncPhone(); syncTracking(); };
  syncAll();
  form.addEventListener('change', syncAll);
  document.addEventListener('consentchange', syncAll);

  // form.name would return the field called "name", not the form's own name.
  const formName = form.getAttribute('name');
  let started = false;
  form.addEventListener('input', () => { syncPhone(); if (!started) { started = true; track('form_start', { form: formName }); } });
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    syncAll();
    const status = form.querySelector('[data-status]');
    for (const fs of form.querySelectorAll('fieldset[data-cbgroup][data-required]')) {
      if (!fs.querySelector('input[type="checkbox"]:checked')) {
        status.className = 'status err'; status.textContent = form.dataset.pick || form.dataset.error;
        fs.scrollIntoView({ block: 'center', behavior: 'smooth' });
        return;
      }
    }
    if (!form.reportValidity()) return;
    const btn = form.querySelector('button[type="submit"]');
    btn.disabled = true; status.className = 'status'; status.textContent = form.dataset.sending;
    try {
      const data = new URLSearchParams(new FormData(form));
      // Not '/': that address redirects, and a redirect drops the enquiry.
      const r = await fetch(form.dataset.thanks, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: data.toString() });
      if (!r.ok) throw new Error(String(r.status));
      track('form_sent', { form: formName, variant: form.querySelector('[name="ab_variant"]')?.value || '' });
      // Give the ad and analytics hits a moment to leave before the page changes.
      if (adsOk()) await new Promise((ok) => setTimeout(ok, 300));
      location.href = form.dataset.thanks;
    } catch {
      btn.disabled = false; status.className = 'status err'; status.textContent = form.dataset.error;
    }
  });
});
