export const inr = (n: number) => (n ? '₹' + Math.round(n).toLocaleString('en-IN') : 'On request');
export const shortInr = (n: number) => {
  if (!n) return 'On request';
  if (n >= 100000) return '₹' + (n / 100000).toFixed(n % 100000 === 0 ? 0 : 1) + ' L';
  if (n >= 1000) return '₹' + Math.round(n / 1000) + 'k';
  return '₹' + n;
};
export const kfmt = (n: number) => (n >= 1000 ? (n / 1000).toFixed(1).replace(/\.0$/, '') + 'k' : String(n));
export const nd = (nights: number) => `${nights}N/${nights + 1}D`;
export const MONTH_NAMES: Record<string, string> = { JAN: 'Jan', FEB: 'Feb', MAR: 'Mar', APR: 'Apr', MAY: 'May', JUN: 'Jun', JUL: 'Jul', AUG: 'Aug', SEP: 'Sep', OCT: 'Oct', NOV: 'Nov', DEC: 'Dec' };
export const CLASS_LABEL: Record<string, string> = { standard: 'Standard', value: 'Value', premium: 'Premium' };
export const THEME_LABEL: Record<string, string> = {
  honeymoon: 'Honeymoon', family: 'Family', luxury: 'Luxury', pilgrimage: 'Pilgrimage', adventure: 'Adventure',
  wildlife: 'Wildlife', youth: 'Youth & Friends', festive: 'Festive Specials', winter: 'Winter Specials', cruise: 'Cruises', seniors: 'Seniors',
};
export const routeLine = (cities: { name: string; nights: number }[]) => {
  const merged: { name: string; nights: number }[] = [];
  for (const c of cities) {
    const last = merged[merged.length - 1];
    if (last && last.name === c.name) last.nights += c.nights; else merged.push({ ...c });
  }
  return merged;
};
