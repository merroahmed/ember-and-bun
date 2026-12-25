// Restaurant details. Anything left as null shows a neutral placeholder on the site
// (see `placeholders`) until you fill it in.
export const site = {
  name: 'Ember & Bun',
  tagline: ['Built in layers.', 'Made to be remembered.'],
  currency: 'USD', // any ISO code, e.g. 'EGP', 'EUR'
  locale: 'en-US',
  contact: {
    address: null, // '12 Example Street, City'
    hours: null, // 'Every day, 12 to 11'
    phone: null, // '+00 000 000 000'
    email: null, // 'hello@example.com'
  },
  social: [
    { label: 'Instagram', url: null },
    { label: 'TikTok', url: null },
  ],
  placeholders: { address: 'Your address', hours: 'Opening hours', phone: 'Phone number', email: 'Email address' },
}
