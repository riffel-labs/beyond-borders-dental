import { SITE_ENV } from '../lib/site';

/** Sample banners for Terri to look at (Dec 22, 2026). QA only: the main site keeps its current headings until Terri picks. */
const SAMPLES = ['/', '/playa-del-carmen', '/guides/is-dental-work-in-mexico-safe'];
export const showBanner = (path: string) => SITE_ENV === 'qa' && SAMPLES.includes(path);
