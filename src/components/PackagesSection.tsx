import { useMemo, useState } from 'react';
import { Calendar, Check, Clock, X } from 'lucide-react';
import { PACKAGES_DATA, PAYMENT_METHODS } from '../data/mockData';
import { TRANSLATIONS } from '../data/i18n';
import { BookingRecord, Currency, Locale, TourPackage } from '../types';
import {
  formatDateAr,
  formatPrice,
  generateReferenceCode,
  validateEmail,
  validatePhone,
} from '../utils/format';
import { SafeImage } from './SafeImage';

interface PackagesSectionProps {
  locale: Locale;
  currency: Currency;
  filter: { destination: string; month: string } | null;
  onCreateBooking: (booking: BookingRecord) => void;
  onToast: (type: 'success' | 'error' | 'info', msg: string) => void;
}

export function PackagesSection({
  locale,
  currency,
  filter,
  onCreateBooking,
  onToast,
}: PackagesSectionProps) {
  const t = TRANSLATIONS[locale];
  const [selectedCountry, setSelectedCountry] = useState('الكل');
  const [activePackage, setActivePackage] = useState<TourPackage | null>(null);
  const [travelers, setTravelers] = useState(2);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [paymentMethod, setPaymentMethod] = useState(PAYMENT_METHODS[0]);

  const countries = ['الكل', 'تركيا', 'الإمارات', 'ماليزيا', 'تونس', 'أوروبا'];

  const filteredPackages = useMemo(() => {
    const dest = filter?.destination || (selectedCountry === 'الكل' ? '' : selectedCountry);
    return PACKAGES_DATA.filter((pkg) => {
      if (dest && !pkg.countryAr.includes(dest) && !pkg.destinationAr.includes(dest)) {
        return false;
      }
      if (filter?.month && filter.month !== 'all' && !pkg.departureDate.startsWith(filter.month)) {
        return false;
      }
      return true;
    });
  }, [filter, selectedCountry]);

  const handleReservePackage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePackage) return;

    if (fullName.trim().length < 3 || !validatePhone(phone) || !validateEmail(email)) {
      onToast('error', 'يرجى إدخال بيانات التواصل كاملة وبشكل صحيح.');
      return;
    }

    const totalDzd = activePackage.priceDzd * travelers;
    const ref = generateReferenceCode('PKG');

    onCreateBooking({
      id: `bk-${Date.now()}`,
      referenceCode: ref,
      type: 'package',
      titleAr: activePackage.titleAr,
      subtitleAr: `${activePackage.durationAr} · ${activePackage.airlineAr}`,
      travelDate: activePackage.departureDate,
      travelersCount: travelers,
      totalDzd,
      status: paymentMethod === 'الدفع نقدًا في الوكالة' ? 'pending_payment' : 'confirmed',
      customerName: fullName.trim(),
      customerPhone: phone.trim(),
      customerEmail: email.trim(),
      paymentMethodAr: paymentMethod,
      createdAt: new Date().toISOString().slice(0, 10),
      details: [
        activePackage.hotelSummaryAr,
        `العودة: ${formatDateAr(activePackage.returnDate, locale)}`,
        ...activePackage.includedAr.slice(0, 2),
      ],
    });

    setActivePackage(null);
    setFullName('');
    setPhone('');
    setEmail('');
    onToast('success', `تم تسجيل حجزك في "${activePackage.titleAr}" برقم مرجع ${ref}`);
  };

  return (
    <section id="packages" className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 scroll-mt-20">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0F2942]">
            {t.sections.packagesTitle}
          </h2>
          <p className="text-sm sm:text-base text-slate-600 mt-1.5">
            {t.sections.packagesSubtitle}
          </p>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
          {countries.map((country) => (
            <button
              key={country}
              type="button"
              onClick={() => setSelectedCountry(country)}
              className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                selectedCountry === country
                  ? 'bg-[#0F2942] text-white'
                  : 'bg-white border border-slate-200 text-slate-600 hover:border-[#0F2942]'
              }`}
            >
              {country}
            </button>
          ))}
        </div>
      </div>

      {/* Featured Asymmetric Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredPackages.map((pkg, idx) => {
          const isFeatured = idx === 0 && filteredPackages.length >= 3;
          const occupancyPct = Math.round(
            ((pkg.totalSeats - pkg.remainingSeats) / pkg.totalSeats) * 100
          );

          return (
            <article
              key={pkg.id}
              className={`group rounded-2xl bg-white border border-slate-200/80 overflow-hidden flex flex-col hover:shadow-lg transition-shadow ${
                isFeatured ? 'lg:col-span-2 lg:flex-row' : ''
              }`}
            >
              <div
                className={`relative overflow-hidden ${
                  isFeatured ? 'h-60 lg:h-auto lg:w-1/2 shrink-0' : 'h-52'
                }`}
              >
                <SafeImage
                  src={pkg.image}
                  alt={pkg.titleAr}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  fallbackTitle={pkg.titleAr}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#091B2E]/75 via-transparent to-transparent" />
                <div className="absolute bottom-3 start-4 end-4 flex items-center justify-between text-white text-xs font-medium">
                  <span>{pkg.countryAr}</span>
                  <span className="inline-flex items-center gap-1 tabular-nums">
                    <Clock className="w-3.5 h-3.5 text-[#D4AF37]" />
                    {pkg.durationAr}
                  </span>
                </div>
              </div>

              <div className="p-5 sm:p-6 flex-1 flex flex-col">
                <div className="text-xs text-slate-500 mb-1.5 flex items-center gap-1.5 tabular-nums">
                  <Calendar className="w-3.5 h-3.5 text-[#D4AF37]" />
                  <span>المغادرة: {formatDateAr(pkg.departureDate, locale)}</span>
                </div>

                <h3 className="font-display text-lg sm:text-xl font-bold text-[#0F2942] mb-2">
                  {pkg.titleAr}
                </h3>

                <ul className="space-y-1.5 mb-4">
                  {pkg.includedAr.slice(0, 3).map((inc) => (
                    <li key={inc} className="text-xs sm:text-sm text-slate-600 flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-[#059669] shrink-0" />
                      <span>{inc}</span>
                    </li>
                  ))}
                </ul>

                {/* Remaining seats indicator */}
                <div className="mb-4">
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="text-slate-500">المقاعد المتبقية</span>
                    <span
                      className={`font-bold tabular-nums ${
                        pkg.remainingSeats <= 5 ? 'text-amber-700' : 'text-[#059669]'
                      }`}
                    >
                      {pkg.remainingSeats} مقاعد من أصل {pkg.totalSeats}
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        pkg.remainingSeats <= 5 ? 'bg-amber-500' : 'bg-[#059669]'
                      }`}
                      style={{ width: `${occupancyPct}%` }}
                    />
                  </div>
                </div>

                <div className="mt-auto pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                  <div>
                    {pkg.originalPriceDzd && (
                      <span className="block text-xs text-slate-400 line-through tabular-nums">
                        {formatPrice(pkg.originalPriceDzd, currency, locale)}
                      </span>
                    )}
                    <span className="font-display text-xl font-bold text-[#0F2942] tabular-nums">
                      {formatPrice(pkg.priceDzd, currency, locale)}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActivePackage(pkg)}
                    className="px-4 py-2.5 rounded-xl bg-[#0F2942] hover:bg-[#1A3B5C] text-white text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
                  >
                    البرنامج والحجز
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Day-by-Day Itinerary & Reservation Modal */}
      {activePackage && (
        <div
          className="fixed inset-0 z-50 bg-[#091B2E]/65 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setActivePackage(null)}
        >
          <div
            className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-52 overflow-hidden">
              <SafeImage
                src={activePackage.image}
                alt={activePackage.titleAr}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#091B2E]/90 via-[#091B2E]/40 to-transparent" />
              <button
                type="button"
                onClick={() => setActivePackage(null)}
                className="absolute top-4 end-4 w-9 h-9 rounded-full bg-white/90 text-[#0F2942] flex items-center justify-center hover:bg-white cursor-pointer"
                aria-label="إغلاق"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="absolute bottom-4 start-6 end-6 text-white">
                <p className="text-xs text-[#D4AF37] font-medium mb-1">
                  {activePackage.durationAr} · {activePackage.airlineAr}
                </p>
                <h3 className="font-display text-2xl font-bold">{activePackage.titleAr}</h3>
              </div>
            </div>

            <div className="p-6 space-y-8">
              {/* Day-by-day timeline */}
              <div>
                <h4 className="font-display text-lg font-bold text-[#0F2942] mb-4">
                  البرنامج اليومي للرحلة
                </h4>
                <ol className="space-y-4 border-s border-slate-200 ps-5 ms-2">
                  {activePackage.itinerary.map((item) => (
                    <li key={item.day} className="relative">
                      <span className="absolute -start-[29px] top-1 w-4 h-4 rounded-full bg-[#0F2942] text-[#D4AF37] text-[10px] font-bold flex items-center justify-center tabular-nums">
                        {item.day}
                      </span>
                      <div className="font-display text-sm font-bold text-[#0F2942]">
                        اليوم {item.day}: {item.titleAr}
                      </div>
                      <p className="text-sm text-slate-600 mt-0.5 leading-relaxed">
                        {item.descriptionAr}
                      </p>
                    </li>
                  ))}
                </ol>
              </div>

              {/* Direct reservation form */}
              <form
                onSubmit={handleReservePackage}
                className="pt-6 border-t border-slate-200 space-y-4"
              >
                <h4 className="font-display text-lg font-bold text-[#0F2942]">
                  احجز مقعدك في هذه الرحلة
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="الاسم الكامل"
                    className="h-11 rounded-xl border border-slate-200 px-3.5 text-sm outline-none focus:border-[#0F2942]"
                  />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="رقم الهاتف"
                    className="h-11 rounded-xl border border-slate-200 px-3.5 text-sm tabular-nums outline-none focus:border-[#0F2942]"
                  />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="البريد الإلكتروني"
                    className="h-11 rounded-xl border border-slate-200 px-3.5 text-sm outline-none focus:border-[#0F2942]"
                  />
                  <select
                    value={travelers}
                    onChange={(e) => setTravelers(Number(e.target.value))}
                    className="h-11 rounded-xl border border-slate-200 px-3.5 text-sm text-[#0F2942] outline-none tabular-nums"
                  >
                    {[1, 2, 3, 4, 5, 6].map((n) => (
                      <option key={n} value={n}>
                        {n} مسافر
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {PAYMENT_METHODS.map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setPaymentMethod(m)}
                      className={`px-2.5 py-2 rounded-xl border text-xs font-medium cursor-pointer transition-colors ${
                        paymentMethod === m
                          ? 'border-[#0F2942] bg-[#0F2942] text-white'
                          : 'border-slate-200 text-slate-600 hover:border-slate-300'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-3">
                  <div>
                    <span className="block text-xs text-slate-500 tabular-nums">
                      الإجمالي لـ {travelers} مسافر
                    </span>
                    <span className="font-display text-2xl font-bold text-[#0F2942] tabular-nums">
                      {formatPrice(activePackage.priceDzd * travelers, currency, locale)}
                    </span>
                  </div>
                  <button
                    type="submit"
                    className="px-7 py-3 rounded-xl bg-[#D4AF37] hover:bg-[#B8921F] text-[#0F2942] font-bold text-sm transition-colors cursor-pointer"
                  >
                    تأكيد الحجز الآن
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
