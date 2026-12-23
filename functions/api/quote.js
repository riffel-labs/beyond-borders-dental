/*
  Receives the quote form (/free-quote) and passes it to Freshsales, the same
  way the Freshsales web form on the old site does. Runs on Cloudflare Pages.
  Nothing here is secret: the form id and owner id are in the public web form.
  No files and no medical records: see CONTENT-TODO.md. Never log what people type.
*/
const FRESHSALES = 'https://beyondbordersdental.myfreshworks.com/crm/sales/smart_form/create_entity?file_attachments_present=false';
const HIDDEN = {
  entity_type: '2',
  'contact[owner_id]': '17000062152',
  'contact[custom_field][cf_dummy_checkbox]': 'on',
  asset_key: '02908a23c5caa40f47d3dee375008212ed3d6e3a89012477f51681b41e9e9bdb',
  // The web form asks these two behind the scenes and always answers No.
  'contact[custom_field][cf_do_you_have_another_treatment_estimate]': 'No',
  'contact[custom_field][cf_do_you_want_to_compare_another_treatment_estimate_with_ours]': 'No',
  file_attachments_present: 'false',
};
/** Our field name -> the Freshsales field, and the longest answer we accept. */
const FIELDS = {
  first_name: ['contact[first_name]', 80],
  last_name: ['contact[last_name]', 80],
  email: ['contact[email]', 200],
  phone: ['contact[mobile_number]', 30],
  city: ['contact[city]', 80],
  state: ['contact[state]', 80],
  country: ['contact[country]', 80],
  treatment: ['contact[custom_field][cf_what_type_of_dental_work_do_you_need]', 80],
  xrays: ['contact[custom_field][cf_do_you_have_a_current_digital_copy_of_your_dental_xrays]', 80],
  plan: ['contact[custom_field][cf_do_you_have_a_current_treatment_plan]', 80],
  where: ['contact[custom_field][cf_where_do_you_prefer_to_go_for_dental_work]', 80],
  when: ['contact[custom_field][cf_how_soon_do_you_need_a_dental_appointment]', 80],
  reach: ['contact[custom_field][cf_do_you_want_to_discuss_your_dental_needs]', 80],
  notes: ['contact[custom_field][cf_do_you_want_to_add_anything_2]', 1000],
};

/** Must be answered. Keep the same as "required" in QuoteForm.astro. */
const REQUIRED = ['first_name', 'last_name', 'email', 'phone', 'state', 'treatment', 'xrays', 'plan', 'where', 'when', 'reach', 'opt_in'];

const back = (request, id) => Response.redirect(new URL(`/free-quote#${id}`, request.url).href, 303);
/** "720-954-8905" -> "+17209548905". Anything that isn't a 10-digit US or Canadian number stays as typed. */
const phone = (v) => {
  const d = v.replace(/\D/g, '');
  if (v.trim().startsWith('+')) return v;
  return d.length === 10 ? `+1${d}` : d.length === 11 && d[0] === '1' ? `+${d}` : v;
};

export async function onRequestPost({ request, env }) {
  // Only our own page may post here.
  const origin = request.headers.get('origin');
  if (origin && origin !== new URL(request.url).origin) return new Response('Not allowed', { status: 403 });
  let form;
  try { form = await request.formData(); } catch { return back(request, 'not-sent'); }
  const get = (k) => { const v = form.get(k); return typeof v === 'string' ? v.trim() : ''; };

  // People never see this field; spam programs fill it in. Look normal, send nothing.
  if (get('website')) return back(request, 'sent');
  if (REQUIRED.some((k) => !get(k)) || get('phone').replace(/\D/g, '').length < 7 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(get('email'))) return back(request, 'not-sent');

  // Freshsales has one permission box. It holds the required one (phone and email);
  // the answer about texts goes with the notes so there's a record of it.
  const values = Object.fromEntries(Object.keys(FIELDS).map((k) => [k, get(k).slice(0, FIELDS[k][1])]));
  values.phone = phone(values.phone);
  values.notes = `${values.notes}\n\n[Website form] OK to text: ${get('texts') ? 'Yes' : 'No'}`.trim();

  const out = new FormData();
  for (const [k, v] of Object.entries(HIDDEN)) out.append(k, v);
  for (const [k, [name]] of Object.entries(FIELDS)) out.append(name, values[k]);
  out.append('opt_in', 'on');

  try {
    const r = await fetch(env.QUOTE_TEST_URL || FRESHSALES, { method: 'POST', body: out, redirect: 'manual', signal: AbortSignal.timeout(15000) });
    if (r.ok) return back(request, 'sent');
    console.error(`Freshsales answered ${r.status}`);
  } catch (e) {
    console.error(`Freshsales could not be reached: ${e.name}`);
  }
  return back(request, 'not-sent');
}

/** Someone opened this address directly. */
export const onRequestGet = ({ request }) => Response.redirect(new URL('/free-quote', request.url).href, 302);
