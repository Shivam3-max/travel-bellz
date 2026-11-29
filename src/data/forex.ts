// Forex products sold through the Thomas Cook partnership, and INDICATIVE selling rates for the converter.
// Rates are placeholders — update daily from the forex desk, or connect a live feed. Never quote these as final.
export const RATES_UPDATED = '19 Nov 2026';
export const RATES: { code: string; name: string; flag: string; inr: number }[] = [
  { code: 'USD', name: 'US Dollar', flag: '🇺🇸', inr: 89.4 },
  { code: 'EUR', name: 'Euro', flag: '🇪🇺', inr: 103.6 },
  { code: 'GBP', name: 'British Pound', flag: '🇬🇧', inr: 117.8 },
  { code: 'AED', name: 'UAE Dirham', flag: '🇦🇪', inr: 24.6 },
  { code: 'SGD', name: 'Singapore Dollar', flag: '🇸🇬', inr: 69.1 },
  { code: 'THB', name: 'Thai Baht', flag: '🇹🇭', inr: 2.78 },
  { code: 'AUD', name: 'Australian Dollar', flag: '🇦🇺', inr: 58.9 },
  { code: 'CAD', name: 'Canadian Dollar', flag: '🇨🇦', inr: 64.2 },
  { code: 'CHF', name: 'Swiss Franc', flag: '🇨🇭', inr: 111.5 },
  { code: 'JPY', name: 'Japanese Yen', flag: '🇯🇵', inr: 0.59 },
  { code: 'NZD', name: 'New Zealand Dollar', flag: '🇳🇿', inr: 52.4 },
  { code: 'MYR', name: 'Malaysian Ringgit', flag: '🇲🇾', inr: 21.1 },
  { code: 'IDR', name: 'Indonesian Rupiah', flag: '🇮🇩', inr: 0.0056 },
  { code: 'HKD', name: 'Hong Kong Dollar', flag: '🇭🇰', inr: 11.6 },
  { code: 'SAR', name: 'Saudi Riyal', flag: '🇸🇦', inr: 24.1 },
  { code: 'VND', name: 'Vietnamese Dong', flag: '🇻🇳', inr: 0.0036 },
  { code: 'KRW', name: 'South Korean Won', flag: '🇰🇷', inr: 0.065 },
  { code: 'LKR', name: 'Sri Lankan Rupee', flag: '🇱🇰', inr: 0.31 },
];

export type ForexService = { slug: string; title: string; short: string; icon: string; image: string; intro: string; points: string[]; steps: string[]; docs: string[] };

export const FOREX_SERVICES: ForexService[] = [
  {
    slug: 'buy-currency', title: 'Buy Foreign Currency', short: 'Cash in 25+ currencies, delivered or ready at our office', icon: 'currency', image: 'forex',
    intro: 'Carry some local cash for taxis, tips and markets. We arrange foreign currency notes at competitive rates — collect from our Panchkula office or get doorstep delivery where available.',
    points: ['USD, EUR, GBP, AED, SGD, THB and 20+ more', 'Rate lock: block a rate by paying a small advance', 'Doorstep delivery or office pickup', 'Combine cash + card for safety'],
    steps: ['Tell us the currency, amount and travel date', 'We share the day’s rate and lock it on confirmation', 'Complete KYC (PAN, passport, ticket/visa)', 'Pay by UPI, card or net banking — collect your currency'],
    docs: ['PAN card', 'Passport (valid)', 'Confirmed ticket and visa (where applicable)'],
  },
  {
    slug: 'forex-cards', title: 'Forex Cards', short: 'Multi-currency and one-currency prepaid travel cards', icon: 'card', image: 'forex-card',
    intro: 'A prepaid forex card locks your exchange rate when you load it, works at shops and ATMs abroad, and is safer than carrying cash. Choose a multi-currency card for multi-country trips or a one-currency card for simple USD spending.',
    points: ['Borderless multi-currency card — load several currencies on one card', 'One Currency Card — load USD, spend in local currency', 'Study Buddy card for students abroad', 'Chip & PIN, contactless, 24×7 helpline, free replacement card'],
    steps: ['Choose card type and currencies', 'Share KYC documents', 'Card issued & loaded — usually same/next working day', 'Reload anytime online or through us'],
    docs: ['PAN card', 'Passport', 'Ticket and visa', 'For students: admission letter'],
  },
  {
    slug: 'reload-card', title: 'Reload Forex Card', short: 'Top up your card while you travel', icon: 'card', image: 'forex-card',
    intro: 'Running low abroad? We reload your Thomas Cook forex card quickly — just message us with the amount and currency.',
    points: ['Reload while abroad', 'Add a new currency to a multi-currency card', 'Rate applied on the day of reload', 'Family can pay from India'],
    steps: ['WhatsApp the card details & amount', 'We confirm the rate', 'Pay online', 'Funds reflect on your card'],
    docs: ['Card details', 'Passport copy on file'],
  },
  {
    slug: 'sell-currency', title: 'Sell Foreign Currency', short: 'Convert leftover currency back to rupees', icon: 'currency', image: 'forex',
    intro: 'Back home with unspent dollars or dirhams? Sell them back to us at a fair buy-back rate and get the amount in your bank account.',
    points: ['Leftover notes & unused forex card balance', 'Transparent buy-back rates', 'Bank transfer of proceeds', 'Within RBI timelines for encashment'],
    steps: ['Tell us the currency & amount', 'Get the buy-back rate', 'Visit the office or schedule pickup where available', 'Receive rupees in your account'],
    docs: ['PAN card', 'Passport', 'Encashment certificate if applicable'],
  },
  {
    slug: 'money-transfer', title: 'Send Money Abroad', short: 'Fees, living expenses, medical and family maintenance', icon: 'globe', image: 'money-transfer',
    intro: 'Outward remittance under RBI’s Liberalised Remittance Scheme — university fees, living expenses, overseas medical treatment, gifts and family maintenance — with clear rates and guidance on TCS.',
    points: ['University fees and living expenses', 'Overseas medical treatment', 'Family maintenance & gifts', 'TCS guidance as per current income-tax rules'],
    steps: ['Share purpose, amount & beneficiary details', 'We confirm rate and charges', 'Complete A2 form & KYC', 'Money is wired to the beneficiary bank'],
    docs: ['PAN card', 'Passport / Aadhaar', 'Purpose documents (admission letter, invoice, medical estimate)', 'Beneficiary bank details'],
  },
];
export const forexBySlug = (s: string) => FOREX_SERVICES.find((f) => f.slug === s);
