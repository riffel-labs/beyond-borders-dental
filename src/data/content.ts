/*
  Site content in one place. Edit the words here and every page that uses
  them updates. Rules (see CLAUDE.md): no prices, no promises, no invented
  clinics, reviews or credentials.
*/

export const CONTACT = {
  phoneDisplay: '720-954-8905',
  phoneHref: 'tel:+17209548905',
  email: 'info@beyondbordersdental.com',
  whatsappHref: 'https://wa.me/17209548905',
  caseWorker: 'Terri',
} as const;

export const DISCLOSURE =
  "We're paid by our partner clinics, not by you. Our service is free to you, and you pay the clinic the same price you would if you went to them directly.";

export const NAV = [
  { href: '/how-it-works/', label: 'How it works' },
  { href: '/treatments/', label: 'Treatments' },
  { href: '/locations/', label: 'Locations' },
  { href: '/about/', label: 'About us' },
  { href: '/faq/', label: 'Questions' },
] as const;

export const STEPS = [
  {
    title: 'Talk with us',
    body: 'Call, email or message us on WhatsApp. Tell us what your dentist at home has recommended, or what is bothering you. No cost and no pressure.',
  },
  {
    title: 'Get matched with a clinic',
    body: 'We suggest a partner clinic that fits your treatment, your timeline and the city that is easiest for you to reach. The clinic gives you its own estimate.',
  },
  {
    title: 'Plan your trip',
    body: 'We help set up your appointments and share practical tips on getting there, where to stay and what to bring.',
  },
  {
    title: 'We stay with you',
    body: 'Questions before, during or after your visit come to a real person who knows your situation, including once you are back home.',
  },
] as const;

export const TREATMENTS = [
  {
    slug: 'implants',
    name: 'Dental implants',
    summary: 'A replacement for a single missing tooth or several teeth, anchored in the jaw.',
    detail:
      'Implants usually take more than one visit, spaced weeks or months apart, so the bone can heal. Your dentist will give you a timeline before you commit.',
  },
  {
    slug: 'full-arch',
    name: 'All-on-4 and All-on-6',
    summary: 'A full set of upper or lower teeth fixed on four or six implants.',
    detail:
      'An option for people who have lost most of their teeth or wear dentures they are unhappy with. Whether it suits you is decided by the dentist after an exam and x-rays.',
  },
  {
    slug: 'dentures',
    name: 'Dentures',
    summary: 'Full or partial dentures, including snap-in dentures held by implants.',
    detail:
      'Traditional dentures can often be made in a shorter trip than implant work. Ask us which options our partner clinics offer.',
  },
  {
    slug: 'crowns-bridges',
    name: 'Crowns and bridges',
    summary: 'Caps that protect a damaged tooth, and bridges that fill a gap.',
    detail:
      'Common, everyday dentistry. Many people combine crowns with other work in one trip.',
  },
  {
    slug: 'veneers',
    name: 'Veneers',
    summary: 'Thin coverings that change the look of the front teeth.',
    detail: 'A cosmetic treatment. The dentist will talk through what is realistic for your teeth.',
  },
  {
    slug: 'general',
    name: 'General and full-mouth care',
    summary: 'Cleanings, fillings, root canals, extractions and full-mouth plans.',
    detail:
      'If you need several things done, a clinic can build a full treatment plan and estimate so you can see the whole picture up front.',
  },
] as const;

export type City = {
  slug: string;
  name: string;
  region: string;
  gettingThere: string;
  goodFor: string;
};

export const CITIES: City[] = [
  {
    slug: 'los-algodones',
    name: 'Los Algodones',
    region: 'Baja California, near Yuma, Arizona',
    gettingThere:
      'A small border town you can walk into from the Andrade crossing in California, a short drive from Yuma, Arizona. Many visitors come for the day and sleep on the US side.',
    goodFor: 'People in Arizona, Southern California and the western states, and winter visitors in the Yuma area.',
  },
  {
    slug: 'tijuana',
    name: 'Tijuana',
    region: 'Baja California, across from San Diego',
    gettingThere:
      'Just across the border from San Diego. You can cross on foot or by car, and San Diego and Tijuana both have airports.',
    goodFor: 'People on the West Coast, or anyone who can fly into San Diego.',
  },
  {
    slug: 'juarez',
    name: 'Ciudad Juárez',
    region: 'Chihuahua, across from El Paso, Texas',
    gettingThere:
      'Across the Rio Grande from El Paso. Fly into El Paso and cross by car or on foot.',
    goodFor: 'People in Texas, New Mexico, Colorado and the central states.',
  },
  {
    slug: 'playa-del-carmen',
    name: 'Playa del Carmen',
    region: 'Quintana Roo, on the Caribbean coast',
    gettingThere:
      'About an hour south of Cancún International Airport, which has direct flights from many US and Canadian cities.',
    goodFor: 'People who prefer to fly, travelers from the East Coast and Canada, and anyone who wants a calm place to recover.',
  },
];

export const FAQS = [
  {
    q: 'Does it cost anything to use Beyond Borders Dental?',
    a: DISCLOSURE,
  },
  {
    q: 'How do you choose your partner clinics?',
    a: 'We only refer to clinics we know personally and have long-standing relationships with, some going back to 2016. We also stay in touch with the patients we refer, so we hear first-hand how their care went.',
  },
  {
    q: 'How much will my treatment cost?',
    a: 'Prices depend on your teeth and the treatment, so we never guess. Send us your x-rays or your treatment plan from home and the clinic will give you its own estimate.',
  },
  {
    q: 'How long will I need to stay?',
    a: 'It depends on the treatment. Simple work may take a few days. Implants usually need two or more trips, months apart. The clinic will give you a timeline before you decide.',
  },
  {
    q: 'What documents do I need?',
    a: 'To return to the United States you need a valid passport, or a passport card if you cross by land. Canadians need a valid passport. Check current border rules before you travel.',
  },
  {
    q: 'Can I bring someone with me?',
    a: 'Yes, and we encourage it. A spouse, friend or family member is welcome at appointments.',
  },
  {
    q: 'Who do I call if I have a question after I get home?',
    a: `Call us. ${CONTACT.caseWorker} and our team stay in touch with you after treatment and can help you reach your clinic.`,
  },
] as const;
