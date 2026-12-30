import { useState } from 'react';
import { Briefcase, ChevronDown, Globe, Menu, X } from 'lucide-react';
import { Currency, Locale, SearchTab } from '../types';
import { TRANSLATIONS } from '../data/i18n';
import { BrandLogo } from './BrandLogo';

interface NavbarProps {
  locale: Locale;
  currency: Currency;
  bookingsCount: number;
  onLocaleChange: (locale: Locale) => void;
  onCurrencyChange: (currency: Currency) => void;
  onNavigateTab: (tab: SearchTab) => void;
  onOpenBookings: () => void;
}

const LOCALES: { code: Locale; label: string }[] = [
  { code: 'ar', label: 'العربية' },
  { code: 'fr', label: 'Français' },
  { code: 'en', label: 'English' },
];

const CURRENCIES: { code: Currency; label: string }[] = [
  { code: 'DZD', label: 'د.ج' },
  { code: 'EUR', label: 'EUR €' },
  { code: 'USD', label: 'USD $' },
];

export function Navbar({
  locale,
  currency,
  bookingsCount,
  onLocaleChange,
  onCurrencyChange,
  onNavigateTab,
  onOpenBookings,
}: NavbarProps) {
  const t = TRANSLATIONS[locale];
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks: { id: SearchTab; label: string; href: string }[] = [
    { id: 'flights', label: t.nav.flights, href: '#flights' },
    { id: 'hotels', label: t.nav.hotels, href: '#hotels' },
    { id: 'packages', label: t.nav.packages, href: '#packages' },
    { id: 'visa', label: t.nav.visa, href: '#visa' },
    { id: 'umrah', label: t.nav.umrah, href: '#umrah' },
  ];

  const handleLinkClick = (tab: SearchTab) => {
    setMobileOpen(false);
    onNavigateTab(tab);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
        {/* Zone 1: Brand wordmark */}
        <a
          href="#top"
          className="focus-visible:outline-2 focus-visible:outline-offset-4 rounded-md"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        >
          <BrandLogo label={t.brand} />
        </a>

        {/* Zone 2: Primary navigation links */}
        <nav className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#0F2942]/80">
          {navLinks.map((link) => (
            <a
              key={link.id}
              href={link.href}
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick(link.id);
              }}
              className="whitespace-nowrap shrink-0 py-1 hover:text-[#0F2942] border-b-2 border-transparent hover:border-[#D4AF37] transition-colors"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Language, currency, and primary My Bookings action */}
        <div className="hidden md:flex items-center gap-2.5 shrink-0">
          <div className="relative flex items-center">
            <Globe className="w-3.5 h-3.5 text-slate-500 pointer-events-none absolute start-2.5" />
            <select
              aria-label="اختيار اللغة"
              value={locale}
              onChange={(e) => onLocaleChange(e.target.value as Locale)}
              className="appearance-none bg-transparent hover:bg-slate-100 text-xs font-medium text-[#0F2942] ps-7 pe-6 py-2 rounded-lg cursor-pointer transition-colors"
            >
              {LOCALES.map((loc) => (
                <option key={loc.code} value={loc.code}>
                  {loc.label}
                </option>
              ))}
            </select>
            <ChevronDown className="w-3 h-3 text-slate-500 pointer-events-none absolute end-2" />
          </div>

          <span className="h-4 w-px bg-slate-200" aria-hidden="true" />

          <div className="relative flex items-center">
            <select
              aria-label="اختيار العملة"
              value={currency}
              onChange={(e) => onCurrencyChange(e.target.value as Currency)}
              className="appearance-none bg-transparent hover:bg-slate-100 text-xs font-semibold text-[#0F2942] ps-2.5 pe-6 py-2 rounded-lg cursor-pointer tabular-nums transition-colors"
            >
              {CURRENCIES.map((cur) => (
                <option key={cur.code} value={cur.code}>
                  {cur.label}
                </option>
              ))}
            </select>
            <ChevronDown className="w-3 h-3 text-slate-500 pointer-events-none absolute end-1.5" />
          </div>

          <button
            type="button"
            onClick={onOpenBookings}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0F2942] hover:bg-[#1A3B5C] text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Briefcase className="w-4 h-4 text-[#D4AF37]" />
            <span>{t.nav.myBookings}</span>
            {bookingsCount > 0 && (
              <span className="text-xs font-semibold text-[#D4AF37] tabular-nums">
                ({bookingsCount})
              </span>
            )}
          </button>
        </div>

        {/* Mobile menu trigger */}
        <div className="flex md:hidden items-center gap-2">
          <button
            type="button"
            onClick={onOpenBookings}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#0F2942] text-white text-xs font-medium whitespace-nowrap"
          >
            <Briefcase className="w-3.5 h-3.5 text-[#D4AF37]" />
            <span>{t.nav.myBookings}</span>
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="p-2 rounded-lg text-[#0F2942] hover:bg-slate-100 transition-colors"
            aria-label={mobileOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile slide-down drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-4 shadow-lg">
          <nav className="flex flex-col divide-y divide-slate-100">
            {navLinks.map((link) => (
              <a
                key={link.id}
                href={link.href}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(link.id);
                }}
                className="py-3 text-sm font-medium text-[#0F2942] hover:text-[#B8921F]"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="pt-2 border-t border-slate-100 grid grid-cols-2 gap-3">
            <label className="block">
              <span className="block text-xs text-slate-500 mb-1">اللغة</span>
              <select
                value={locale}
                onChange={(e) => onLocaleChange(e.target.value as Locale)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-[#0F2942]"
              >
                {LOCALES.map((loc) => (
                  <option key={loc.code} value={loc.code}>
                    {loc.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="block text-xs text-slate-500 mb-1">العملة</span>
              <select
                value={currency}
                onChange={(e) => onCurrencyChange(e.target.value as Currency)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-[#0F2942] tabular-nums"
              >
                {CURRENCIES.map((cur) => (
                  <option key={cur.code} value={cur.code}>
                    {cur.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
      )}
    </header>
  );
}
