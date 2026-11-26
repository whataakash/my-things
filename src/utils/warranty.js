export const CATEGORIES = [
  'Electronics',
  'Appliances',
  'Audio',
  'Furniture',
  'Home',
  'Other',
];

export const WARRANTY_PRESETS = [
  { label: '6 Mo', months: 6 },
  { label: '1 Yr', months: 12 },
  { label: '2 Yr', months: 24 },
  { label: '3 Yr', months: 36 },
  { label: '5 Yr', months: 60 },
];

export function getTodayString() {
  const now = new Date();
  return toDateString(now);
}

export function toDateString(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseDateString(dateStr) {
  if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return null;
  const [y, m, d] = dateStr.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  if (date.getFullYear() !== y || date.getMonth() !== m - 1 || date.getDate() !== d) {
    return null;
  }
  return date;
}

export function calculateExpiryDate(purchaseDateStr, months) {
  const base = parseDateString(purchaseDateStr);
  const totalMonths = Number(months);
  if (!base || !totalMonths || totalMonths <= 0) return '';
  const result = new Date(base.getFullYear(), base.getMonth() + totalMonths, base.getDate());
  return toDateString(result);
}

export function getDaysRemaining(expiryDateStr) {
  const expiry = parseDateString(expiryDateStr);
  if (!expiry) return null;
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffMs = expiry.getTime() - today.getTime();
  return Math.round(diffMs / (1000 * 60 * 60 * 24));
}

export function getWarrantyStatus(expiryDateStr) {
  const daysLeft = getDaysRemaining(expiryDateStr);
  if (daysLeft === null) {
    return { status: 'active', label: 'No Expiry', daysLeft: null };
  }
  if (daysLeft < 0) {
    return { status: 'expired', label: 'Expired', daysLeft };
  }
  if (daysLeft <= 30) {
    const label = daysLeft === 0 ? 'Expires today' : `Expires in ${daysLeft}d`;
    return { status: 'expiring', label, daysLeft };
  }
  if (daysLeft >= 365) {
    const years = Math.floor(daysLeft / 365);
    const months = Math.floor((daysLeft % 365) / 30);
    const label = months > 0 ? `Active (${years}y ${months}m)` : `Active (${years}y)`;
    return { status: 'active', label, daysLeft };
  }
  if (daysLeft >= 60) {
    const months = Math.floor(daysLeft / 30);
    return { status: 'active', label: `Active (${months}m)`, daysLeft };
  }
  return { status: 'active', label: `Active (${daysLeft}d)`, daysLeft };
}

export function formatDate(dateStr) {
  const date = parseDateString(dateStr);
  if (!date) return '—';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatPrice(price) {
  const num = Number(price);
  if (!price && price !== 0) return '';
  if (Number.isNaN(num)) return '';
  return `$${num.toFixed(2)}`;
}
