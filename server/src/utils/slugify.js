// "NexCart – E-Commerce Platform" → "nexcart-e-commerce-platform"
export const slugify = (text = '') =>
  text
    .toString()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '') // strip accents
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-') // anything not a-z/0-9 → hyphen
    .replace(/^-+|-+$/g, '') // trim hyphens
    .slice(0, 80)
