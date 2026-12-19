/// <reference types="astro/client" />

/** Build environment: 'prod' | 'qa' | 'preview'. Injected by astro.config.mjs. */
declare const __SITE_ENV__: 'prod' | 'qa' | 'preview';
/** True only for a launched production build. Injected by astro.config.mjs. */
declare const __INDEXABLE__: boolean;
