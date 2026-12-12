// Brand + contact details. Replace the placeholders marked TODO with Travel Bellz's real details.
export const site = {
  name: 'Travel Bellz',
  legalName: 'Travel Bellz Private Limited',
  tagline: 'Live your dreams',
  partnerLine: 'Authorised Thomas Cook India franchise partner',
  phone: '+91 91674 62168',
  phoneHref: 'tel:+919167462168',
  whatsapp: '919915919988', // WhatsApp line (differs from the call number); change in Admin → Settings
  email: 'connect@travelbellz.com',
  address: 'First Floor, SCO 137, near Raffles Hospital, Sector 14, Panchkula, Haryana 134113',
  hours: 'Mon–Sat, 10:00 am – 7:00 pm',
  mapQuery: 'SCO 137, Sector 14, Panchkula, Haryana 134113',
  social: { instagram: '#', facebook: '#', youtube: '#', linkedin: '#' },
};

export const waHref = (number: string, text: string) => `https://wa.me/${String(number).replace(/\D/g, '')}?text=${encodeURIComponent(text)}`;

export const nav = [
  {
    label: 'Holidays',
    href: '/holidays',
    children: [
      { label: 'India Holidays', href: '/holidays/india', note: 'Kashmir to Kerala' },
      { label: 'International Holidays', href: '/holidays/international', note: 'Dubai to Europe' },
      { label: 'Group Tours', href: '/group-tours', note: 'Tour manager, fixed departures' },
      { label: 'Customised Holidays', href: '/customised-holidays', note: 'Private, flexible dates' },
      { label: 'Deals & Offers', href: '/deals', note: 'Live discounts' },
      { label: 'All Packages', href: '/holidays', note: 'Search & filter everything' },
    ],
  },
  { label: 'Honeymoon', href: '/honeymoon' },
  { label: 'Visa', href: '/visa' },
  { label: 'Forex', href: '/forex' },
  { label: 'Corporate', href: '/corporate' },
  {
    label: 'More',
    href: '/about',
    children: [
      { label: 'Travel Insurance', href: '/travel-insurance', note: 'Cover for every trip' },
      { label: 'About Travel Bellz', href: '/about', note: 'Our story & team' },
      { label: 'Contact & Office', href: '/contact', note: 'Visit us in Panchkula' },
      { label: 'FAQs', href: '/faq', note: 'Quick answers' },
    ],
  },
];
