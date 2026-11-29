// Compacts harvested Thomas Cook data (data/raw/srp + data/raw/pdp) into the site's data files:
//   src/data/generated/packages.json      — package summaries (cards, filters, search)
//   src/data/generated/destinations.json  — destination index (cities, states, countries, regions)
//   data/packages/<id>.json               — package details (itinerary, inclusions, hotels…)
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const RAW = path.join(ROOT, 'data/raw');
const OUT = path.join(ROOT, 'src/data/generated');
const DET = path.join(ROOT, 'data/packages');
fs.mkdirSync(OUT, { recursive: true });
fs.mkdirSync(DET, { recursive: true });

const slug = (s) => String(s || '').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const ENT = { nbsp: ' ', amp: '&', ndash: '–', mdash: '—', rsquo: '’', lsquo: '‘', ldquo: '“', rdquo: '”', quot: '"', apos: "'", hellip: '…', lt: '<', gt: '>', bull: '•', deg: '°', eacute: 'é', egrave: 'è', ccedil: 'ç', uuml: 'ü', ouml: 'ö', auml: 'ä', rarr: '→', times: '×', frac12: '½' };
const decode = (s) => String(s || '').replace(/&(#\d+|#x[0-9a-f]+|\w+);/gi, (m, e) => (e[0] === '#' ? String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : +e.slice(1)) : ENT[e.toLowerCase()] ?? m));
const text = (html) => decode(String(html || '').replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|li|div|h\d)>/gi, '\n').replace(/<[^>]+>/g, '')).replace(/[ \t ]+/g, ' ').replace(/\n\s*\n+/g, '\n').trim();
const list = (html) => {
  const s = String(html || '');
  const items = [...s.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi)].map((m) => text(m[1])).filter(Boolean);
  if (items.length) return items;
  return text(s).split('\n').map((x) => x.replace(/^[•\-*]\s*/, '').trim()).filter((x) => x.length > 1);
};
// Keep simple formatting only; drop inline styles/spans/attributes. Rewrite brand mentions.
const clean = (html) => brand(decode(String(html || '')
  .replace(/<(script|style)[\s\S]*?<\/\1>/gi, '')
  .replace(/<(\/?)(strong|b)\b[^>]*>/gi, '<$1strong>')
  .replace(/<(\/?)(em|i)\b[^>]*>/gi, '<$1em>')
  .replace(/<(\/?)(p|ul|ol|li)\b[^>]*>/gi, '<$1$2>')
  .replace(/<br\s*\/?>/gi, '<br>')
  .replace(/<(?!\/?(strong|em|p|ul|ol|li|br)\b)[^>]+>/gi, '')
  .replace(/<p>\s*(&nbsp;| |\s)*<\/p>/gi, '')
  .replace(/(<br>\s*){2,}/g, '<br>')).replace(/ /g, ' ').trim());
const brand = (s) => String(s || '')
  .replace(/Thomas Cook( India)?('s)? (tour manager|Tour Manager)/g, 'our tour manager')
  .replace(/Thomas Cook/g, 'Thomas Cook');

const CLASS = { 0: 'standard', 1: 'value', 2: 'premium' };
const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

// Country → region (for international hubs)
const REGION = {
  Europe: ['France', 'Italy', 'Switzerland', 'Germany', 'Austria', 'Netherlands', 'Belgium', 'Spain', 'Portugal', 'Greece', 'United Kingdom', 'England', 'Scotland', 'Ireland', 'Norway', 'Sweden', 'Finland', 'Denmark', 'Iceland', 'Czech Republic', 'Hungary', 'Poland', 'Croatia', 'Slovenia', 'Slovakia', 'Romania', 'Bulgaria', 'Serbia', 'Montenegro', 'Bosnia and Herzegovina', 'Albania', 'Macedonia', 'North Macedonia', 'Estonia', 'Latvia', 'Lithuania', 'Luxembourg', 'Monaco', 'Liechtenstein', 'Malta', 'Cyprus', 'Vatican City', 'Holy See', 'San Marino', 'Andorra', 'Russia', 'Ukraine', 'Belarus', 'Moldova', 'Turkey', 'Wales', 'Northern Ireland', 'Faroe Islands', 'Gibraltar'],
  'Middle East': ['United Arab Emirates', 'Oman', 'Qatar', 'Bahrain', 'Kuwait', 'Saudi Arabia', 'Jordan', 'Israel', 'Lebanon', 'Egypt', 'Iran'],
  'South East Asia': ['Thailand', 'Singapore', 'Malaysia', 'Indonesia', 'Vietnam', 'Cambodia', 'Laos', 'Myanmar', 'Philippines', 'Brunei', 'East Timor'],
  'East Asia': ['Japan', 'South Korea', 'China', 'Hong Kong', 'Macau', 'Taiwan', 'Mongolia'],
  'Indian Ocean & Neighbours': ['Maldives', 'Mauritius', 'Seychelles', 'Sri Lanka', 'Nepal', 'Bhutan', 'Bangladesh', 'Reunion', 'Madagascar'],
  'Australia & Pacific': ['Australia', 'New Zealand', 'Fiji', 'Tahiti', 'French Polynesia', 'Papua New Guinea'],
  Americas: ['United States', 'USA', 'United States of America', 'Canada', 'Mexico', 'Brazil', 'Argentina', 'Peru', 'Chile', 'Colombia', 'Ecuador', 'Bolivia', 'Costa Rica', 'Cuba', 'Bahamas', 'Jamaica', 'Panama', 'Puerto Rico', 'Uruguay', 'Paraguay', 'Guatemala'],
  Africa: ['South Africa', 'Kenya', 'Tanzania', 'Morocco', 'Namibia', 'Botswana', 'Zimbabwe', 'Zambia', 'Uganda', 'Rwanda', 'Ethiopia', 'Tunisia', 'Mozambique', 'Ghana', 'Nigeria', 'Senegal'],
  'Central Asia & Caucasus': ['Kazakhstan', 'Uzbekistan', 'Kyrgyzstan', 'Tajikistan', 'Turkmenistan', 'Azerbaijan', 'Georgia', 'Armenia'],
};
const regionOf = (country) => Object.entries(REGION).find(([, cs]) => cs.includes(country))?.[0] || 'More Destinations';

// Theme normalisation
const THEME_RULES = [
  ['honeymoon', /honeymoon|couple|romantic/i],
  ['family', /family|kids/i],
  ['luxury', /luxury|taj hotel|premium/i],
  ['pilgrimage', /spiritual|jyotirlinga|pilgrim|darshan|char dham|yatra|temple/i],
  ['adventure', /adventure|sporty|trek/i],
  ['wildlife', /wildlife|safari/i],
  ['youth', /youth|student|friends/i],
  ['festive', /diwali|durga|festive|festival|christmas|new year/i],
  ['winter', /winter|snow/i],
  ['cruise', /cruise/i],
  ['seniors', /senior/i],
];
const themesFor = (names, pkgName, tag) => {
  const out = new Set();
  for (const n of [...names, tag || '']) for (const [k, re] of THEME_RULES) if (re.test(n)) out.add(k);
  if (/honeymoon|romantic|couple/i.test(pkgName)) out.add('honeymoon');
  if (/cruise/i.test(pkgName)) out.add('cruise');
  if (/yatra|darshan|jyotirling|dham|temple|pilgrim|tirupati|vaishno|kailash/i.test(pkgName)) out.add('pilgrimage');
  if (/safari|wildlife|jungle|national park/i.test(pkgName)) out.add('wildlife');
  return [...out];
};

// ---------- read SRP ----------
const pk = new Map(); // id -> summary
const listingTitles = {};
for (const f of fs.readdirSync(path.join(RAW, 'srp'))) {
  const j = JSON.parse(fs.readFileSync(path.join(RAW, 'srp', f), 'utf8'));
  listingTitles[f.replace('.json', '')] = j.h1 || j.title;
  for (const p of j.packages || []) {
    const d = p.packageDetail || {};
    if (!d.packageId || d.pkgStatusId === 0) continue;
    const prev = pk.get(d.packageId);
    if (prev) { prev._seen++; continue; }
    const intl = d.pkgSubtypeId?.pkgTypeId === 1 || (d.countryType && d.countryType !== 'Domestic');
    const group = d.pkgSubtypeId?.pkgSubtypeName === 'GIT';
    const cities = (d.tcilHolidayTimelineCollection || []).sort((a, b) => a.position - b.position)
      .map((t) => ({ name: t.cityCode?.cityName, code: t.cityCode?.cityCode, country: t.cityCode?.countryName, nights: t.noOfNights }))
      .filter((c) => c.name);
    const nights = cities.reduce((s, c) => s + (c.nights || 0), 0) || Math.max(0, (d.duration || 1) - 1);
    const classes = {};
    if (d.isPackageClassStandard === 'Y' || p.startingPriceStandard) classes.standard = { price: p.startingPriceStandard || 0, strike: p.strikeoutPriceStandard || 0 };
    if (d.isPackageClassDelux === 'Y' || p.startingPriceDelux) classes.value = { price: p.startingPriceDelux || 0, strike: p.strikeoutPriceDelux || 0 };
    if (d.isPackageClassPremium === 'Y' || p.startingPricePremium) classes.premium = { price: p.startingPricePremium || 0, strike: p.strikeoutPricePremium || 0 };
    for (const k of Object.keys(classes)) if (!classes[k].price) delete classes[k];
    const price = p.minimumStartingPrice || Math.min(...Object.values(classes).map((c) => c.price).filter(Boolean), Infinity);
    const minClass = CLASS[p.minimumPricePackageClassId] || 'standard';
    const strike = classes[minClass]?.strike || 0;
    const themeNames = (d.tcilHolidayThemeCollection || []).map((t) => t.name);
    const months = [...new Set((d.tcilHolidayTravelmonthCollection || []).map((m) => m.monthCode))].sort((a, b) => MONTHS.indexOf(a) - MONTHS.indexOf(b));
    const hubs = [...new Set((d.tcilHolidayLtPricingCollection || []).map((h) => h.cityName).filter(Boolean))];
    const cats = p.cats || [];
    const incl = (type) => cats.some((c) => c.type === type && c.isTypeIncluded === 'Y');
    const name = decode(d.pkgName).trim();
    pk.set(d.packageId, {
      id: d.packageId,
      slug: `${slug(name)}-${d.packageId.toLowerCase()}`,
      name,
      scope: intl ? 'international' : 'india',
      tourType: group ? 'group' : 'customised',
      nights,
      days: nights + 1,
      country: intl ? (cities[0]?.country || d.countryName) : 'India',
      state: intl ? '' : (d.stateName || ''),
      countries: [...new Set(cities.map((c) => c.country).filter(Boolean))],
      cities,
      themes: themesFor(themeNames, name, d.isTcilRecomended),
      themeNames,
      months,
      hubs,
      price: Number.isFinite(price) ? price : 0,
      strike: strike > price ? strike : 0,
      classes,
      rating: d.rating || 0,
      reviews: d.noOfCustomers || 0,
      badge: d.isTcilRecomended || '',
      offer: list(d.offers)[0] || '',
      highlight: text(d.overviewHighlights).slice(0, 220),
      incl: {
        flights: d.isFlightIncluded === 'Y',
        flightsOptional: d.isFlightIncluded !== 'Y' && /optional/i.test(d.flightDefaultMsg || ''),
        hotels: incl('Accomodation') || true,
        sightseeing: incl('Sightseeing') || true,
        meals: incl('Meal') || true,
        transfers: incl('Transfer'),
        visa: d.isVisaIncluded === 'Y',
        tourManager: d.isTourManagerIncluded === 'Y',
        insurance: d.isInsuranceIncluded === 'Y',
      },
      _seen: 1,
      _srp: { cats, flightMsg: d.flightDefaultMsg, visaMsg: d.visaDefaultMsg, tm: d.tourManagerDescription },
    });
  }
}

// ---------- read PDP ----------
let withDetail = 0;
const pdpDir = path.join(RAW, 'pdp');
for (const s of pk.values()) {
  const f = path.join(pdpDir, s.id + '.json');
  const cats = s._srp.cats;
  const byClass = (arr, key = 'packageClassId') => {
    const o = {};
    for (const x of arr || []) { const c = CLASS[x[key]] || 'standard'; (o[c] ||= []).push(x); }
    return o;
  };
  const catBlock = (collection) => {
    const out = {};
    for (const [cls, rows] of Object.entries(byClass(collection))) {
      const o = {};
      for (const r of rows) { const t = r.type === 'Accomodation' ? 'hotels' : r.type?.toLowerCase(); if (!t) continue; o[t] = { included: r.isTypeIncluded === 'Y', items: list(r.typeDefaultMsg) }; }
      out[cls] = o;
    }
    return out;
  };
  let det = { id: s.id, inclusionsByClass: catBlock(cats) };
  if (fs.existsSync(f)) {
    withDetail++;
    const j = JSON.parse(fs.readFileSync(f, 'utf8'));
    const P = j.data || {}; const d = P.packageDetail || {};
    const itin = (d.tcilHolidayItineraryCollection || []).filter((x) => x.isActive !== 'N').sort((a, b) => a.itineraryDay - b.itineraryDay);
    const notesByDay = {};
    for (const n of d.tcilHolidayNotesDetailsCollection || []) if (n.isActive !== 'N') (notesByDay[n.day] ||= []).push(text(n.header || n.description));
    det = {
      ...det,
      itinerary: itin.map((x) => {
        let body = clean(x.itineraryDescription);
        // drop a leading bold-only paragraph (it is shown as the day title)
        body = body.replace(/^\s*<p>\s*<strong>[^<]{0,160}<\/strong>\s*<\/p>\s*/i, '');
        const firstStrong = (x.itineraryDescription || '').match(/<strong>([\s\S]*?)<\/strong>/i);
        let title = text(firstStrong?.[1] || '').replace(/\s+/g, ' ').replace(/[\s:–\-]+$/, '').slice(0, 140);
        const city = x.cityCode?.cityName || '';
        if (!title || title.toLowerCase() === city.toLowerCase()) {
          const sights = (d.tcilHolidaySightseeingDetailsCollection || []).filter((s) => s.day === x.itineraryDay && String(s.packageClassId) === '0').map((s) => s.sightseeingId?.name).filter(Boolean);
          title = sights.length ? `${city ? city + ': ' : ''}${sights.slice(0, 3).join(', ')}` : title || city || `Day ${x.itineraryDay}`;
        }
        return {
          day: x.itineraryDay,
          city: x.cityCode?.cityName || '',
          title,
          html: body,
          meals: text(x.mealDescription),
          stay: clean(x.overnightStay),
          image: x.image || '',
        };
      }),
      includes: Object.fromEntries((d.tcilHolidayIncludeExcludeCollection || []).map((x) => [CLASS[x.packageClassId] || 'standard', list(x.includes)])),
      excludes: Object.fromEntries((d.tcilHolidayIncludeExcludeCollection || []).map((x) => [CLASS[x.packageClassId] || 'standard', list(x.excludes)])),
      thingsToNote: list(d.thingsToNoteDescription).slice(0, 40),
      validFrom: d.validFrom || '',
      validTo: d.validTo || '',
      childAges: d.childMinAge != null ? [d.childMinAge, d.childMaxAge] : null,
      sightseeing: [...new Map((d.tcilHolidaySightseeingDetailsCollection || []).filter((x) => x.isActive !== 'N').map((x) => [x.sightseeingId?.name, { name: x.sightseeingId?.name, city: x.sightseeingId?.cityCode?.cityName || '', about: text(x.sightseeingId?.description).slice(0, 220) }])).values()].filter((x) => x.name).slice(0, 40),
      hotels: Object.fromEntries(Object.entries(byClass(d.tcilHolidayAccomodationDetailsCollection || [])).map(([c, rows]) => [c, [...new Map(rows.map((r) => {
        const H = r.accomodationHotelId || {};
        const h = H.hotelName || '';
        return [h + (H.city || ''), { name: text(h), city: H.cityCode?.cityName || H.city || '', stars: H.starRating || '', nights: r.noOfNights || 0 }];
      })).values()].filter((h) => h.name).slice(0, 20)])),
      cityStates: Object.fromEntries((d.tcilHolidayCityCollection || []).map((c) => [c.cityCode?.cityName, { state: c.cityCode?.stateName || '', country: c.cityCode?.countryName || '', continent: c.cityCode?.continentName || '' }])),
      tourManager: text(d.tourManagerDescription),
      gallery: (d.tcilHolidayPhotoVideoCollection || []).sort((a, b) => a.position - b.position).map((x) => x.altTag || x.name).filter(Boolean),
    };
    // enrich summary
    for (const c of s.cities) { const cs = det.cityStates[c.name]; if (cs) { c.state = cs.state; c.continent = cs.continent; if (!c.country) c.country = cs.country; } }
    if (det.itinerary.length) s.hasItinerary = true;
  }
  fs.writeFileSync(path.join(DET, s.id + '.json'), JSON.stringify(det));
}

// ---------- destinations ----------
const dests = new Map();
const touch = (name, kind, scope, parent, s) => {
  if (!name) return;
  const key = slug(name);
  if (!key) return;
  const x = dests.get(key) || { slug: key, name, kind, scope, parent: parent || '', count: 0, minPrice: 0, ids: new Set() };
  if (!x.ids.has(s.id)) {
    x.ids.add(s.id); x.count++;
    if (s.price && (!x.minPrice || s.price < x.minPrice)) x.minPrice = s.price;
  }
  // a country/state outranks a city with the same name
  const rank = { region: 4, country: 3, state: 2, city: 1 };
  if (rank[kind] > rank[x.kind]) { x.kind = kind; x.parent = parent || ''; }
  dests.set(key, x);
};
for (const s of pk.values()) {
  if (s.scope === 'india') {
    if (s.state && s.state !== 'India') touch(s.state, 'state', 'india', 'India', s);
    for (const c of s.cities) touch(c.name, 'city', 'india', c.state || s.state, s);
  } else {
    for (const country of s.countries) { touch(country, 'country', 'international', regionOf(country), s); touch(regionOf(country), 'region', 'international', '', s); }
    for (const c of s.cities) touch(c.name, 'city', 'international', c.country, s);
    if (s.countries.length > 2 && s.countries.every((c) => regionOf(c) === 'Europe')) touch('Europe', 'region', 'international', '', s);
  }
  s.dest = s.scope === 'india' ? [slug(s.state), ...s.cities.map((c) => slug(c.name))].filter(Boolean) : [...s.countries.map(slug), ...s.cities.map((c) => slug(c.name)), slug(regionOf(s.countries[0] || ''))].filter(Boolean);
  s.region = s.scope === 'india' ? 'India' : regionOf(s.countries[0] || s.country);
  s.dest = [...new Set(s.dest)];
  delete s._srp; delete s._seen;
}

const images = new Set(fs.existsSync(path.join(ROOT, 'public/img/dest')) ? fs.readdirSync(path.join(ROOT, 'public/img/dest')).filter((f) => /\.jpg$/.test(f) && !/-\d\.jpg$/.test(f)).map((f) => f.replace('.jpg', '')) : []);
const destOut = [...dests.values()].map(({ ids, ...x }) => ({ ...x, image: images.has(x.slug) ? x.slug : '' })).sort((a, b) => b.count - a.count);
// package image: first destination with a photo, else region/country/theme fallback
for (const s of pk.values()) {
  const cand = [...s.cities.map((c) => slug(c.name)), slug(s.state), ...s.countries.map(slug), slug(s.region)];
  s.image = cand.find((c) => images.has(c)) || '';
}

// image manifest for <Img> fallbacks
const manifest = [];
for (const g of ['dest', 'theme', 'svc']) {
  const dir = path.join(ROOT, 'public/img', g);
  if (fs.existsSync(dir)) for (const f of fs.readdirSync(dir)) if (/\.jpg$/.test(f)) manifest.push(`${g}/${f.replace('.jpg', '')}`);
}
fs.writeFileSync(path.join(OUT, 'images.json'), JSON.stringify(manifest));
const credFile = path.join(ROOT, 'data/image-credits.json');
if (fs.existsSync(credFile)) {
  const cred = JSON.parse(fs.readFileSync(credFile, 'utf8'));
  const keep = Object.fromEntries(Object.entries(cred).filter(([k]) => fs.existsSync(path.join(ROOT, 'public/img', k))));
  fs.writeFileSync(credFile, JSON.stringify(keep, null, 1));
}

const pkgs = [...pk.values()].sort((a, b) => b.reviews - a.reviews);
fs.writeFileSync(path.join(OUT, 'packages.json'), JSON.stringify(pkgs));
fs.writeFileSync(path.join(OUT, 'destinations.json'), JSON.stringify(destOut));
fs.writeFileSync(path.join(OUT, 'meta.json'), JSON.stringify({ builtAt: new Date().toISOString(), packages: pkgs.length, withDetail, destinations: destOut.length }));
console.log(`packages ${pkgs.length} (with itinerary detail ${withDetail}), destinations ${destOut.length}`);
console.log('scopes', pkgs.reduce((o, p) => ((o[p.scope + '/' + p.tourType] = (o[p.scope + '/' + p.tourType] || 0) + 1), o), {}));
console.log('themes', pkgs.reduce((o, p) => (p.themes.forEach((t) => (o[t] = (o[t] || 0) + 1)), o), {}));
