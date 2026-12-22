/*
  Shared site wording and facts in one place. Edit here and every page that
  uses them updates. Rules (CLAUDE.md + Terri's brief):
  - Never name partner clinics or dentists.
  - Prices belong to the dentists: always "in Mexico", never "with us".
  - No promises ("guaranteed", "painless", "risk-free").
*/

export const CONTACT = {
  phoneDisplay: '720-954-8905',
  phoneHref: 'tel:+17209548905',
  smsHref: 'sms:+17209548905',
  whatsappHref: 'https://wa.me/17209548905',
  email: 'ask@beyondbordersdental.com',
  emailHref: 'mailto:ask@beyondbordersdental.com',
  hours: 'Monday to Friday, 9 a.m. to 6 p.m. Mountain Time',
  based: 'Based in Colorado',
} as const;

/** Opens the review form on our Google Business Profile (link from Terri). */
export const GOOGLE_REVIEW = 'https://g.page/r/CYb0iauKV9ZLEAE/review';

export const DISCLOSURE =
  "We're paid by our partner clinics, not by you. Our help is free, and you pay the clinic the same price as booking with them yourself.";

/** Month the prices below were confirmed by the clinics. */
export const PRICES_CONFIRMED = 'December 2026';

export type Price = { name: string; us: string; mx: string; href?: string };

/** Typical prices in Mexico (Terri's brief, confirmed Dec 2026) vs. typical US prices (Terri's price research). */
export const PRICES: Price[] = [
  { name: 'Zirconia crown, one tooth', us: '$1,200–1,400', mx: '$500–550', href: '/dental-crowns-mexico' },
  { name: '3-unit bridge (replaces 1 tooth)', us: '$3,600–3,800', mx: '$1,500–1,650', href: '/dental-crowns-mexico' },
  { name: 'Root canal', us: '$800–1,500', mx: '$250–400', href: '/root-canal-mexico' },
  { name: 'Veneer, per tooth', us: '$800–2,500', mx: '$500–550', href: '/dental-veneers-mexico' },
  { name: 'Traditional dentures, per arch', us: '$1,100–2,500', mx: '$800–1,000', href: '/dentures-mexico' },
  { name: 'Single implant, with abutment and crown', us: '$3,000–5,000', mx: '$1,800–2,200', href: '/dental-implants-mexico' },
  { name: 'Snap-in dentures, per arch', us: 'Varies widely', mx: '$5,000–6,000', href: '/dentures-mexico' },
  { name: 'All-on-4, per arch', us: '$25,000–38,000', mx: '$11,500–15,000', href: '/all-on-4-mexico' },
  { name: 'All-on-6, per arch', us: 'More than All-on-4', mx: '$13,500–17,000', href: '/all-on-4-mexico' },
  { name: 'Full-mouth reconstruction, per arch', us: '$30,000–90,000+ for the whole mouth', mx: 'About $12,000–15,000', href: '/all-on-4-mexico' },
];

export const STEPS = [
  { title: 'Send us your x-rays', body: 'Or your dentist’s treatment plan, by email or WhatsApp. No x-rays yet? Call and tell us what’s going on.' },
  { title: 'Get a plan and price', body: 'We match you with a dentist we know personally. You get a written plan, a clear price and the clinic’s guarantee.' },
  { title: 'Plan your trip', body: 'We suggest hotels near the clinic. The clinic picks you up for every appointment.' },
  { title: 'We stay with you', body: 'Questions after you’re home still come to us. If something isn’t right, we speak up for you.' },
] as const;

export type CityCard = { slug: string; name: string; near: string };
export const CITY_CARDS: CityCard[] = [
  { slug: 'los-algodones', name: 'Los Algodones', near: 'Walk across near Yuma, Arizona' },
  { slug: 'mexicali', name: 'Mexicali', near: 'Across from Calexico, California' },
  { slug: 'juarez', name: 'Juárez', near: 'Across from El Paso, Texas' },
  { slug: 'tijuana', name: 'Tijuana', near: 'Across from San Diego' },
  { slug: 'playa-del-carmen', name: 'Playa del Carmen', near: 'Fly into Cancún, transfers included' },
];

export type Tile = { href: string; title: string; sub: string };
/** Home page: "What are you looking for help with?" */
export const TREATMENT_TILES: Tile[] = [
  { href: '/dental-implants-mexico', title: 'Implants', sub: 'One tooth or several' },
  { href: '/all-on-4-mexico', title: 'Full set of teeth', sub: 'All-on-4 and All-on-6' },
  { href: '/dentures-mexico', title: 'Dentures', sub: 'Traditional or snap-in' },
  { href: '/dental-crowns-mexico', title: 'Crowns and bridges', sub: 'Repair a tooth or fill a gap' },
  { href: '/root-canal-mexico', title: 'Root canal', sub: 'Save a painful tooth' },
  { href: '/contact', title: 'I’m not sure', sub: 'Talk it through with us' },
];

export const NAV = [
  { href: '/treatments', label: 'Treatments' },
  { href: '/prices', label: 'Prices' },
  { href: '/locations', label: 'Locations' },
  { href: '/how-it-works', label: 'How it works' },
  { href: '/guides', label: 'Guides' },
  { href: '/about', label: 'About' },
] as const;

export const LEGAL_LINKS = [
  { href: '/privacy-policy', label: 'Privacy policy' },
  { href: '/sms-privacy-policy', label: 'SMS privacy' },
  { href: '/terms', label: 'Terms' },
  { href: '/cancellation-policy', label: 'Cancellation policy' },
] as const;

/** Guides are signed by the team: Terri prefers not to be named publicly (her Dec 2026 docs). A named author or dentist reviewer would help SEO (standards/seo.md). */
export const AUTHOR = { name: 'The Beyond Borders Dental team' } as const;
