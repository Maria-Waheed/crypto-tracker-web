export const SYMBOLS = { usd: '$', inr: '₹', pkr: 'Rs ' };
export const CURRENCIES = [
  { code: 'usd', label: 'USD', flag: '🇺🇸', name: 'USD' },
  { code: 'inr', label: 'INR', flag: '🇮🇳', name: 'Indian Rupee' },
  { code: 'pkr', label: 'PKR', flag: '🇵🇰', name: 'Pakistani Rupee' },
];

export const currencySymbol = (c) => SYMBOLS[c?.toLowerCase()] ?? '';
export const priceFor = (coin, c) => coin.prices?.[c] ?? coin.currentPrice ?? 0;
export function formatPrice(coin, c) {
  const p = priceFor(coin, c);
  const code = c.toLowerCase();
  return currencySymbol(code) + p.toFixed(code === 'usd' ? 4 : code === 'inr' || code === 'pkr' ? 2 : 4);
}
export function convertedValue(coin, field, c) {
  const base = coin.currentPrice || 1;
  return (coin[field] || 0) * (priceFor(coin, c) / base);
}
export function formatCap(v) {
  if (v >= 1e12) return (v / 1e12).toFixed(1) + 'T';
  if (v >= 1e9) return (v / 1e9).toFixed(1) + 'B';
  if (v >= 1e6) return (v / 1e6).toFixed(1) + 'M';
  if (v >= 1e3) return (v / 1e3).toFixed(1) + 'K';
  return v.toFixed(0);
}
export const initials = (s = 'N/A') => (s.length >= 2 ? s.slice(0, 2) : s).toUpperCase();

// seeded random so sample charts stay stable between renders
export function seeded(seed) {
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) { h = Math.imul(h ^ seed.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}
export function sampleData(seed, positive = true, points = 15) {
  const r = seeded(seed); let v = 100; const out = [];
  for (let i = 0; i < points; i++) {
    let ch = (r() - 0.5) * 10;
    if (i > points * 0.7) ch = positive ? Math.abs(ch) : -Math.abs(ch);
    v += ch; out.push(v);
  }
  return out;
}
export function marketOverviewData() {
  const r = seeded('overview'); let v = 45000; const out = [];
  for (let i = 0; i < 24; i++) { let ch = (r() - 0.5) * 2000; if (i > 18) ch += 500; v += ch; out.push(v); }
  return out;
}

// ---- password rules (same as Flutter PasswordValidator) ----
export function validatePassword(pw = '') {
  const req = {
    minLength: pw.length >= 8,
    hasUppercase: /[A-Z]/.test(pw),
    hasLowercase: /[a-z]/.test(pw),
    hasNumber: /[0-9]/.test(pw),
    hasSpecialChar: /[!@#$%^&*(),.?":{}|<>]/.test(pw),
  };
  const labels = {
    minLength: 'At least 8 characters',
    hasUppercase: 'At least 1 uppercase letter (A-Z)',
    hasLowercase: 'At least 1 lowercase letter (a-z)',
    hasNumber: 'At least 1 number (0-9)',
    hasSpecialChar: 'At least 1 special character (!@#$%^&*(),.?":{}|<>)',
  };
  const strength = Object.values(req).filter(Boolean).length;
  const text = ['Very Weak', 'Very Weak', 'Weak', 'Fair', 'Good', 'Strong'][strength];
  const color = ['#ff4d4f', '#ff4d4f', '#FF9500', '#fadb14', '#95de64', '#34C759'][strength];
  return {
    isValid: strength === 5, strength, text, color,
    list: Object.keys(req).map((k) => ({ key: k, text: labels[k], met: req[k] })),
  };
}
export const isEmail = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e || '');

export async function sha(s) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
