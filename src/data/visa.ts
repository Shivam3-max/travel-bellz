// Visa desk content for Indian passport holders. Indicative only — rules, fees and timelines change often;
// the visa desk confirms current requirements for each application. Update entries as the desk advises.
export type Visa = {
  slug: string; name: string; region: string; image: string;
  mode: string; // how the visa is obtained
  processing: string; // typical processing time, indicative
  popular?: boolean;
  notes: string[];
  extraDocs: string[];
};

export const COMMON_DOCS = [
  'Passport valid for at least 6 months beyond return, with 2+ blank pages',
  'Recent passport-size photographs to the embassy’s specification',
  'Confirmed return air tickets / travel itinerary',
  'Hotel bookings or invitation letter',
  'Bank statements for the last 3–6 months (stamped)',
  'Income tax returns (last 2–3 years)',
  'Employment proof — leave letter & salary slips, or business registration for self-employed',
  'Cover letter stating purpose and dates of travel',
];

export const VISAS: Visa[] = [
  { slug: 'dubai-uae', name: 'Dubai / UAE', region: 'Middle East', image: 'dubai', mode: 'e-Visa', processing: '3–5 working days', popular: true, notes: ['30 and 60-day tourist visas', 'Some travellers with valid US/UK/EU visas may qualify for visa on arrival — we check eligibility'], extraDocs: ['Colour scan of passport front & back', 'Photo on white background'] },
  { slug: 'schengen', name: 'Schengen (Europe)', region: 'Europe', image: 'europe', mode: 'Sticker visa · biometrics at VFS/BLS', processing: '15 working days (can be longer in peak season)', popular: true, notes: ['One visa covers 29 European countries', 'Apply to the country of main stay / first entry', 'Appointments fill fast before summer — apply 6–8 weeks ahead'], extraDocs: ['Travel insurance with minimum €30,000 medical cover', 'Day-wise itinerary', 'Schengen application form', 'Previous visas (copies)'] },
  { slug: 'united-kingdom', name: 'United Kingdom', region: 'Europe', image: 'london', mode: 'Online application + biometrics', processing: '3 weeks standard; priority services available', popular: true, notes: ['Standard Visitor visa — 6 months, 2, 5 and 10-year options', 'Priority and super-priority processing at extra cost'], extraDocs: ['Online form printout & appointment confirmation', 'Property / investment proofs (helpful)'] },
  { slug: 'usa', name: 'United States', region: 'Americas', image: 'usa', mode: 'DS-160 + consular interview', processing: 'Interview wait times vary by city — check early', popular: true, notes: ['B1/B2 visitor visa, usually valid up to 10 years', 'We help with DS-160, appointment scheduling and interview preparation'], extraDocs: ['DS-160 confirmation page', 'Appointment confirmation', 'Visa fee receipt'] },
  { slug: 'canada', name: 'Canada', region: 'Americas', image: 'canada', mode: 'Online application + biometrics', processing: 'Several weeks — varies', notes: ['Temporary resident (visitor) visa', 'Strong financial and ties-to-India documents matter'], extraDocs: ['Family information form', 'Purpose-of-travel documents', 'Biometrics appointment'] },
  { slug: 'australia', name: 'Australia', region: 'Australia & Pacific', image: 'australia', mode: 'Online (ImmiAccount)', processing: '2–4 weeks typically', popular: true, notes: ['Visitor visa (subclass 600)', 'Health examinations may be requested'], extraDocs: ['Form 1419 details', 'Proof of funds', 'Invitation letter if visiting family'] },
  { slug: 'new-zealand', name: 'New Zealand', region: 'Australia & Pacific', image: 'new-zealand', mode: 'Online application', processing: '3–4 weeks typically', notes: ['Visitor visa', 'Apply well before travel in peak season'], extraDocs: ['Proof of funds', 'Onward/return ticket'] },
  { slug: 'singapore', name: 'Singapore', region: 'South East Asia', image: 'singapore', mode: 'e-Visa via authorised agent', processing: '3–5 working days', popular: true, notes: ['Applied through authorised visa agents — we file for you'], extraDocs: ['Form 14A', 'Photo to specification'] },
  { slug: 'thailand', name: 'Thailand', region: 'South East Asia', image: 'thailand', mode: 'Visa exemption / e-Visa (rules change often)', processing: 'Same day to a few days', popular: true, notes: ['Thailand has offered visa exemption to Indian tourists in recent years — we confirm the rule in force for your dates', 'Digital arrival card may be required'], extraDocs: ['Return ticket', 'Hotel bookings', 'Proof of funds'] },
  { slug: 'malaysia', name: 'Malaysia', region: 'South East Asia', image: 'malaysia', mode: 'Visa exemption / eNTRI / e-Visa (rules change often)', processing: '1–3 working days for e-Visa', notes: ['Entry rules for Indians have changed several times — we confirm before you book', 'Malaysia Digital Arrival Card required'], extraDocs: ['Return ticket', 'Hotel bookings'] },
  { slug: 'indonesia-bali', name: 'Indonesia (Bali)', region: 'South East Asia', image: 'bali', mode: 'e-Visa on Arrival', processing: '1–3 working days online', popular: true, notes: ['e-VoA can be applied online before travel', 'Bali tourist levy payable separately'], extraDocs: ['Return ticket', 'Hotel bookings'] },
  { slug: 'vietnam', name: 'Vietnam', region: 'South East Asia', image: 'vietnam', mode: 'e-Visa', processing: '3–5 working days', notes: ['Single and multiple-entry e-Visas available'], extraDocs: ['Passport scan', 'Photo'] },
  { slug: 'japan', name: 'Japan', region: 'East Asia', image: 'japan', mode: 'Sticker visa / e-Visa via VFS', processing: '5–7 working days', notes: ['Tourist visa via authorised agencies', 'Day-wise itinerary required'], extraDocs: ['Day-wise itinerary (Japan format)', 'Visa application form'] },
  { slug: 'south-korea', name: 'South Korea', region: 'East Asia', image: 'south-korea', mode: 'Sticker visa', processing: '7–10 working days', notes: ['Tourist visa through the embassy / authorised agency'], extraDocs: ['Application form', 'Itinerary'] },
  { slug: 'hong-kong', name: 'Hong Kong', region: 'East Asia', image: 'hong-kong', mode: 'Pre-arrival registration', processing: 'Online, usually quick', notes: ['Indian nationals complete Pre-arrival Registration before travel — we check current status'], extraDocs: ['Passport scan', 'Return ticket'] },
  { slug: 'china', name: 'China', region: 'East Asia', image: 'china', mode: 'Sticker visa · biometrics', processing: '4–7 working days', notes: ['Tourist (L) visa', 'Online form + appointment'], extraDocs: ['Online application form', 'Hotel bookings & itinerary'] },
  { slug: 'turkey', name: 'Türkiye', region: 'Europe', image: 'turkey', mode: 'Sticker visa / e-Visa if eligible', processing: '7–15 working days', notes: ['e-Visa available to Indians holding valid US/UK/Schengen visas — otherwise sticker visa'], extraDocs: ['Application form', 'Travel insurance'] },
  { slug: 'egypt', name: 'Egypt', region: 'Africa', image: 'egypt', mode: 'e-Visa / sticker visa', processing: '5–7 working days', notes: ['Visa on arrival possible for holders of certain visas — we check'], extraDocs: ['Hotel bookings', 'Return ticket'] },
  { slug: 'south-africa', name: 'South Africa', region: 'Africa', image: 'south-africa', mode: 'Sticker visa / e-Visa', processing: '10–15 working days', notes: ['Tourist visa', 'Unabridged birth certificate needed for minors'], extraDocs: ['Yellow fever certificate if transiting endemic countries', 'Bank statements'] },
  { slug: 'kenya', name: 'Kenya', region: 'Africa', image: 'kenya', mode: 'Electronic Travel Authorisation (eTA)', processing: '3 working days typically', notes: ['eTA required before travel'], extraDocs: ['Passport scan', 'Return ticket', 'Hotel bookings'] },
  { slug: 'sri-lanka', name: 'Sri Lanka', region: 'Indian Ocean & Neighbours', image: 'sri-lanka', mode: 'ETA (online)', processing: '1–2 working days', notes: ['ETA rules and fees have changed recently — we confirm'], extraDocs: ['Passport scan', 'Return ticket'] },
  { slug: 'maldives', name: 'Maldives', region: 'Indian Ocean & Neighbours', image: 'maldives', mode: 'Visa on arrival (free, 30 days)', processing: 'On arrival', popular: true, notes: ['IMUGA traveller declaration within 96 hours of travel', 'Confirmed resort booking required'], extraDocs: ['Confirmed hotel/resort booking', 'Return ticket'] },
  { slug: 'mauritius', name: 'Mauritius', region: 'Indian Ocean & Neighbours', image: 'mauritius', mode: 'Visa on arrival', processing: 'On arrival', notes: ['Free visa on arrival for tourists', 'Online arrival form'], extraDocs: ['Hotel booking', 'Return ticket', 'Proof of funds'] },
  { slug: 'seychelles', name: 'Seychelles', region: 'Indian Ocean & Neighbours', image: 'seychelles', mode: 'Visitor permit on arrival + travel authorisation', processing: 'Online authorisation before travel', notes: ['Apply for travel authorisation online'], extraDocs: ['Hotel booking', 'Return ticket'] },
  { slug: 'oman', name: 'Oman', region: 'Middle East', image: 'oman', mode: 'e-Visa', processing: '3–5 working days', notes: ['Tourist e-Visa'], extraDocs: ['Passport scan', 'Photo'] },
  { slug: 'qatar', name: 'Qatar', region: 'Middle East', image: 'oman', mode: 'Visa-free / Hayya (rules change)', processing: 'On arrival / online', notes: ['Indians have enjoyed visa-free entry with conditions — we confirm'], extraDocs: ['Hotel booking', 'Return ticket'] },
  { slug: 'saudi-arabia', name: 'Saudi Arabia', region: 'Middle East', image: 'saudi-arabia', mode: 'e-Visa / Umrah visa', processing: '1–5 working days', notes: ['Tourist e-Visa eligibility depends on existing visas held', 'Umrah visas via authorised operators'], extraDocs: ['Passport scan', 'Photo', 'Vaccination certificates for Umrah'] },
  { slug: 'russia', name: 'Russia', region: 'Europe', image: 'russia', mode: 'Unified e-Visa', processing: '4 working days', notes: ['e-Visa for short tourist stays'], extraDocs: ['Travel insurance', 'Photo'] },
  { slug: 'azerbaijan', name: 'Azerbaijan', region: 'Central Asia & Caucasus', image: 'azerbaijan', mode: 'e-Visa (ASAN)', processing: '3 working days', notes: ['Popular short break from North India'], extraDocs: ['Passport scan'] },
  { slug: 'kazakhstan', name: 'Kazakhstan', region: 'Central Asia & Caucasus', image: 'kazakhstan', mode: 'Visa-free for short stays / e-Visa (check)', processing: 'Varies', notes: ['Entry rules for Indians have been relaxed — we confirm current status'], extraDocs: ['Return ticket', 'Hotel booking'] },
  { slug: 'nepal', name: 'Nepal', region: 'Indian Ocean & Neighbours', image: 'nepal', mode: 'No visa for Indian citizens', processing: '—', notes: ['Carry a valid passport or Voter ID', 'Kailash Mansarovar requires separate China permits'], extraDocs: ['Passport or Voter ID card'] },
  { slug: 'bhutan', name: 'Bhutan', region: 'Indian Ocean & Neighbours', image: 'bhutan', mode: 'Entry permit (no visa for Indians)', processing: 'At entry point / online', notes: ['Sustainable Development Fee applies', 'Permit for areas beyond Thimphu & Paro'], extraDocs: ['Passport or Voter ID card', 'Hotel bookings'] },
];
export const visaBySlug = (s: string) => VISAS.find((v) => v.slug === s);
