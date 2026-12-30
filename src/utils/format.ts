import { Currency, Locale } from '../types';

const RATES: Record<Currency, number> = {
  DZD: 1,
  EUR: 1 / 245,
  USD: 1 / 225,
};

export function formatPrice(amountDzd: number, currency: Currency, locale: Locale = 'ar'): string {
  const converted = Math.round(amountDzd * RATES[currency]);
  const numLocale = locale === 'ar' ? 'fr-DZ' : locale === 'fr' ? 'fr-FR' : 'en-US';
  const formattedNumber = new Intl.NumberFormat(numLocale, {
    maximumFractionDigits: 0,
  }).format(converted);

  if (currency === 'DZD') {
    return locale === 'ar' ? `${formattedNumber} د.ج` : `${formattedNumber} DZD`;
  }
  if (currency === 'EUR') {
    return `${formattedNumber} €`;
  }
  return `$${formattedNumber}`;
}

export function generateReferenceCode(prefix = 'NZM'): string {
  const num = Math.floor(1200 + Math.random() * 8799);
  return `${prefix}-2026-${num}`;
}

export function validateEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function validatePhone(phone: string): boolean {
  const cleaned = phone.replace(/[\s\-()]/g, '');
  return cleaned.length >= 9 && /^\+?\d+$/.test(cleaned);
}

export function formatDateAr(isoDate: string, locale: Locale = 'ar'): string {
  if (!isoDate) return '';
  const date = new Date(isoDate + 'T00:00:00');
  if (Number.isNaN(date.getTime())) return isoDate;
  const loc = locale === 'ar' ? 'ar-DZ' : locale === 'fr' ? 'fr-FR' : 'en-US';
  return new Intl.DateTimeFormat(loc, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}
