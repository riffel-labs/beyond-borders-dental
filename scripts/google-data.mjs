// Looks up the site's Google Search Console and Analytics numbers. Read-only:
// it never changes anything at Google. Usage: npm run google -- help
import { exit, argv, env } from 'node:process';

const HELP = `npm run google -- <what> [--days=28]

  trend             visits from Google, month by month (up to 16 months)
  pages             pages people reach from Google, compared with the period before
  searches          what people typed, compared with the period before
  page /prices      the searches that lead to one page
  status /prices    whether Google shows that page, and when it last looked
  visitors          Analytics: where visits come from, and top pages
  leads             Analytics: calls, texts, WhatsApp, emails and quote forms`;

const SITE = 'https://beyondbordersdental.com';
const PROPERTY = '570080433';
const LAG = 2; // Search Console runs about two days behind
const API = 'https://searchconsole.googleapis.com';
const SEARCH = `${API}/webmasters/v3/sites/${encodeURIComponent(SITE + '/')}/searchAnalytics/query`;
const VISITS = `https://analyticsdata.googleapis.com/v1beta/properties/${PROPERTY}:runReport`;

const stop = (message) => {
  console.error(message);
  exit(1);
};
const day = (ago) => new Date(Date.now() - ago * 864e5).toISOString().slice(0, 10);
const int = (n) => Math.round(n).toLocaleString('en-US');
const short = (url) => url.replace(SITE, '');

async function signIn() {
  if (!env.GOOGLE_SIGNIN_B64)
    stop('No Google sign-in here. GOOGLE_SIGNIN_B64 is not set in this environment: ask Jason.');
  let saved;
  try {
    saved = JSON.parse(Buffer.from(env.GOOGLE_SIGNIN_B64, 'base64').toString());
  } catch {
    stop('GOOGLE_SIGNIN_B64 is damaged or only partly copied: ask Jason to paste it again.');
  }
  const { client_id, client_secret, refresh_token } = saved;
  const response = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    body: new URLSearchParams({ client_id, client_secret, refresh_token, grant_type: 'refresh_token' }),
  });
  const answer = await response.json();
  if (!answer.access_token)
    stop(`Google refused the sign-in (${answer.error}). Jason needs to sign in again and save a new line.`);
  return answer.access_token;
}

async function ask(token, url, body) {
  const response = await fetch(url, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const answer = await response.json();
  if (!response.ok) stop(`Google said no (${response.status}): ${answer.error?.message}`);
  return answer;
}

const searchRows = async (token, body) => (await ask(token, SEARCH, { rowLimit: 25000, ...body })).rows ?? [];
const best = (rows) => rows.sort((a, b) => b.clicks - a.clicks || b.impressions - a.impressions).slice(0, 25);

async function visitRows(token, days, dimensions, metrics, more = {}) {
  const { rows = [] } = await ask(token, VISITS, {
    dateRanges: [{ startDate: `${days}daysAgo`, endDate: 'today' }],
    dimensions: dimensions.map((name) => ({ name })),
    metrics: metrics.map((name) => ({ name })),
    ...more,
  });
  return rows.map((r) => [...r.dimensionValues.map((v) => v.value), ...r.metricValues.map((v) => int(v.value))]);
}

function table(head, rows) {
  if (!rows.length) return console.log('Nothing recorded for this period.');
  const all = [head, ...rows].map((r) => r.map(String));
  const width = head.map((_, i) => Math.max(...all.map((r) => r[i].length)));
  for (const r of all) console.log(r.map((v, i) => (i ? v.padStart(width[i]) : v.padEnd(width[i]))).join('  '));
}

async function compare(token, dimension, days) {
  const get = (from, to) =>
    searchRows(token, { startDate: day(from), endDate: day(to), dimensions: [dimension] });
  const [now, before] = await Promise.all([get(LAG + days - 1, LAG), get(LAG + 2 * days - 1, LAG + days)]);
  const old = new Map(before.map((r) => [r.keys[0], r.clicks]));
  console.log(`${day(LAG + days - 1)} to ${day(LAG)}, compared with the ${days} days before\n`);
  table(
    [dimension, 'clicks', 'before', 'shown', 'position'],
    best(now).map((r) => [short(r.keys[0]), int(r.clicks), int(old.get(r.keys[0]) ?? 0), int(r.impressions), r.position.toFixed(1)]),
  );
}

const [what = 'help', ...rest] = argv.slice(2);
const days = Number(rest.find((a) => a.startsWith('--days='))?.slice(7) ?? 28);
if (!Number.isInteger(days) || days < 1 || days > 480) stop('--days must be a number from 1 to 480.');
const path = rest.find((a) => !a.startsWith('--'));
const needPath = () => (path?.startsWith('/') ? SITE + path : stop('Say which page, like /prices'));

const lookups = {
  async trend(token) {
    const months = new Map();
    for (const r of await searchRows(token, { startDate: day(486), endDate: day(LAG), dimensions: ['date'] })) {
      const m = months.get(r.keys[0].slice(0, 7)) ?? { days: 0, clicks: 0, shown: 0 };
      m.days++;
      m.clicks += r.clicks;
      m.shown += r.impressions;
      months.set(r.keys[0].slice(0, 7), m);
    }
    table(['month', 'days', 'clicks', 'shown'], [...months].map(([k, m]) => [k, m.days, int(m.clicks), int(m.shown)]));
  },
  pages: (token) => compare(token, 'page', days),
  searches: (token) => compare(token, 'query', days),
  async page(token) {
    const rows = await searchRows(token, {
      startDate: day(LAG + days - 1),
      endDate: day(LAG),
      dimensions: ['query'],
      dimensionFilterGroups: [{ filters: [{ dimension: 'page', operator: 'equals', expression: needPath() }] }],
    });
    table(['search', 'clicks', 'shown', 'position'], best(rows).map((r) => [r.keys[0], int(r.clicks), int(r.impressions), r.position.toFixed(1)]));
  },
  async status(token) {
    const { inspectionResult } = await ask(token, `${API}/v1/urlInspection/index:inspect`, {
      inspectionUrl: needPath(),
      siteUrl: SITE + '/',
    });
    const s = inspectionResult.indexStatusResult;
    console.log(`${s.coverageState}. Last looked: ${s.lastCrawlTime?.slice(0, 10) ?? 'never'}. Google's address for it: ${s.googleCanonical ?? 'none yet'}`);
  },
  async visitors(token) {
    const by = (d, limit) => visitRows(token, days, [d], ['sessions', 'engagedSessions'], { limit });
    const [from, landing] = await Promise.all([by('sessionDefaultChannelGroup', 10), by('landingPage', 15)]);
    table(['came from', 'visits', 'engaged'], from);
    console.log();
    table(['first page', 'visits', 'engaged'], landing);
    console.log('\nMany "Direct" visits that are not engaged are usually bots.');
  },
  async leads(token) {
    const rows = await visitRows(token, days, ['date', 'pagePath'], ['eventCount'], {
      dimensionFilter: { filter: { fieldName: 'eventName', stringFilter: { value: 'generate_lead' } } },
      orderBys: [{ dimension: { dimensionName: 'date' }, desc: true }],
    });
    table(['date', 'page', 'leads'], rows);
  },
};

if (!Object.hasOwn(lookups, what)) {
  console.log(HELP);
  exit(what === 'help' ? 0 : 1);
}
if (what === 'page' || what === 'status') needPath();
await lookups[what](await signIn());
