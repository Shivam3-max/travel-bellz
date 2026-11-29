export type Theme = { key: string; label: string; icon: string; image: string; title: string; sub: string; intro: string; points: string[] };

export const THEMES: Theme[] = [
  {
    key: 'honeymoon', label: 'Honeymoon', icon: 'heart', image: 'honeymoon',
    title: 'Honeymoon packages', sub: 'Private, unhurried and a little bit special',
    intro: 'From houseboats in Kashmir to overwater villas in the Maldives, our honeymoon holidays are planned around the two of you — private transfers, couple-friendly hotels and room to slow down.',
    points: ['Private transfers & sightseeing', 'Romantic stays — upgrades where available', 'Candlelight dinners & couple experiences on request', 'Flexible dates around your wedding'],
  },
  {
    key: 'family', label: 'Family', icon: 'users', image: 'family',
    title: 'Family holidays', sub: 'Trips the grandparents and the kids will both enjoy',
    intro: 'Family holidays need easy pacing, comfortable hotels and food everyone likes. These packages are built for exactly that — with child pricing, family rooms and Indian meals on many itineraries.',
    points: ['Child & extra-bed pricing', 'Indian meals on most group tours', 'Kid-friendly sightseeing', 'Senior-friendly pacing on request'],
  },
  {
    key: 'pilgrimage', label: 'Pilgrimage', icon: 'temple', image: 'pilgrimage',
    title: 'Pilgrimage & spiritual tours', sub: 'Char Dham, Jyotirlingas, Kailash and more',
    intro: 'Darshan-focused itineraries with the logistics handled — helicopter and pony bookings where needed, comfortable stays near temples and support for elderly travellers.',
    points: ['Char Dham, Do Dham & Jyotirlinga circuits', 'Kailash Mansarovar & Nepal yatras', 'Help with registrations & permits', 'Senior-friendly arrangements'],
  },
  {
    key: 'luxury', label: 'Luxury', icon: 'diamond', image: 'luxury',
    title: 'Luxury holidays', sub: 'Five-star stays, private experiences, nothing left to chance',
    intro: 'Palace hotels, Taj stays, private guides and premium cabins. Choose a luxury package as it is, or let us upgrade any itinerary to the Premium class.',
    points: ['Premium & 5-star hotel classes', 'Private chauffeur-driven transfers', 'Curated dining & experiences', 'A dedicated planner throughout'],
  },
  {
    key: 'adventure', label: 'Adventure', icon: 'mountain', image: 'adventure',
    title: 'Adventure holidays', sub: 'Mountains, deserts, oceans — with the safety handled',
    intro: 'Ladakh road trips, desert safaris, rafting, glaciers and dive islands. Active itineraries from operators we trust.',
    points: ['Treks, safaris & water sports', 'Vetted local operators', 'Acclimatisation built into high-altitude trips', 'Travel insurance options'],
  },
  {
    key: 'wildlife', label: 'Wildlife', icon: 'paw', image: 'wildlife',
    title: 'Wildlife & safari', sub: 'Tigers in India, the great migration in Africa',
    intro: 'Jungle lodges and game drives — from Jim Corbett and Kaziranga to the Masai Mara and Kruger.',
    points: ['Game drives & jungle safaris', 'Lodges inside or near the parks', 'Best-season timing advice', 'Photography-friendly itineraries'],
  },
  {
    key: 'cruise', label: 'Cruises', icon: 'ship', image: 'cruise',
    title: 'Cruise holidays', sub: 'Unpack once, wake up somewhere new',
    intro: 'Short Indian coastal cruises, South-East Asia sailings, Mediterranean and Alaska — cruise-only or combined with land tours.',
    points: ['Cordelia, Royal Caribbean & more', 'Cruise + land combinations', 'Cabin category guidance', 'Shore excursions'],
  },
  {
    key: 'festive', label: 'Festive Specials', icon: 'party', image: 'festival',
    title: 'Festive specials', sub: 'Diwali, Durga Puja, Christmas & New Year departures',
    intro: 'Holiday-season departures timed for the long weekends — book early, these fill fast.',
    points: ['Fixed festive departures', 'New Year gala dinners on select tours', 'Early-bird pricing', 'Group & customised options'],
  },
  {
    key: 'winter', label: 'Winter Specials', icon: 'snow', image: 'snow',
    title: 'Winter specials', sub: 'Snow in the hills, sunshine on the beaches',
    intro: 'Winter group tours and snow holidays across India and abroad.',
    points: ['Snow destinations', 'Winter group departures', 'Warm-weather escapes', 'Christmas markets in Europe'],
  },
  {
    key: 'youth', label: 'Youth & Friends', icon: 'users', image: 'youth',
    title: 'Trips for friends & youth', sub: 'Fun, social and budget-aware',
    intro: 'Youth-special departures and friends’ getaways with the fun bits included.',
    points: ['Youth-special group tours', 'Budget-friendly stays', 'Nightlife & activities', 'Easy instalment planning'],
  },
  {
    key: 'seniors', label: 'Seniors', icon: 'user', image: 'seniors',
    title: 'Senior citizen holidays', sub: 'Comfortable pace, extra care',
    intro: 'Relaxed itineraries, accessible hotels and help at every step for travellers 60+.',
    points: ['Relaxed pacing', 'Accessible hotels', 'Medical-friendly insurance', 'Escorted group options'],
  },
];
export const themeByKey = (k: string) => THEMES.find((t) => t.key === k);
