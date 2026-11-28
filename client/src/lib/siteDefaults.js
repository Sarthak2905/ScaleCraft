// Fallback settings used ONLY if /api/settings can't be loaded (API down).
// The real values come from MongoDB and are edited in Admin → Site Settings.
// Keep in sync with server/src/models/Settings.js → DEFAULT_SETTINGS.
export const DEFAULT_SETTINGS = {
  siteName: 'ScaleCraft',
  tagline: 'We craft software that helps you scale. Partnering with small and growing businesses to build digital products that matter.',
  contact: {
    email: 'hello@scalecraft.dev',
    phone: '+1 (555) 000-0000',
    whatsapp: '',
    address: 'San Francisco, CA, USA',
    mapEmbedUrl: '',
    hours: 'Mon–Sat, 10:00 AM – 7:00 PM',
  },
  social: { linkedin: '', instagram: '', facebook: '', twitter: '', github: '', youtube: '' },
  hero: {
    badge: 'Software Agency for Growing Businesses',
    title: 'We Craft Software That',
    highlight: 'Helps You Scale',
    subtitle: 'From sleek websites to complex business applications — we build digital products that drive real growth for small and scaling businesses.',
  },
  stats: [
    { value: 50, suffix: '+', label: 'Projects Delivered' },
    { value: 30, suffix: '+', label: 'Happy Clients' },
    { value: 4, suffix: '+', label: 'Years Experience' },
    { value: 99, suffix: '%', label: 'Client Satisfaction' },
  ],
  about: {
    story:
      "ScaleCraft was born from a simple observation: small and medium-sized businesses deserve the same quality of software that enterprise companies get — but they often can't access it because of cost, complexity, or communication barriers with technical teams.\n\nFounded in 2020, we set out to change that. We built a team that combines deep technical expertise with a genuine passion for business growth. We don't just write code — we understand your customers, your industry, and your goals.\n\nSince then, we've helped 50+ businesses across retail, healthcare, fintech, and more to build digital products that genuinely moved the needle. And we're just getting started.",
  },
  seo: {
    title: 'ScaleCraft Software | We craft software that helps you scale',
    description: 'ScaleCraft Software - We craft software that helps you scale. Professional web development, custom software, e-commerce, AI integrations and more.',
  },
}
