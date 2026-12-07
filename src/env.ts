/**
 * True on the hosted (GitHub Pages) build, which has no local server: no data/plan.json saving,
 * no live venue-website previews, no direct email sending. Set by VITE_STATIC=1 at build time.
 */
export const STATIC_SITE = import.meta.env.VITE_STATIC === '1'
