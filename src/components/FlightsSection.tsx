import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Clock,
  Luggage,
  Plane,
  ShieldCheck,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { FLIGHTS_DATA, PAYMENT_METHODS } from '../data/mockData';
import { TRANSLATIONS } from '../data/i18n';
import { BookingRecord, Currency, FlightOffer, FlightSearchParams, Locale } from '../types';
import {
  formatDateAr,
  formatPrice,
  generateReferenceCode,
  validateEmail,
  validatePhone,
} from '../utils/format';

interface FlightsSectionProps {
  locale: Locale;
  currency: Currency;
  searchParams: FlightSearchParams | null;
  loading: boolean;
  onCreateBooking: (booking: BookingRecord) => void;
  onToast: (type: 'success' | 'error' | 'info', msg: string) => void;
}

export function FlightsSection({
  locale,
  currency,
  searchParams,
  loading,
  onCreateBooking,
  onToast,
}: FlightsSectionProps) {
  const t = TRANSLATIONS[locale];
  const [stopsFilter, setStopsFilter] = useState<'all' | 'direct' | 'one'>('all');
  const [sortBy, setSortBy] = useState<'price' | 'duration'>('price');
  const [selectedFlight, setSelectedFlight] = useState<FlightOffer | null>(null);

  // Checkout drawer state
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [passport, setPassport] = useState('');
  const [paymentMethod, setPaymentMethod] = useState(PAYMENT_METHODS[0]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const cabin = searchParams?.cabin || 'economy';
  const paxCount = searchParams
    ? searchParams.adults + searchParams.children + searchParams.infants
    : 1;

  const filteredFlights = useMemo(() => {
    let list = [...FLIGHTS_DATA];

    if (searchParams && searchParams.tripType !== 'multicity') {
      const match = list.filter(
        (f) =>
          (!searchParams.from || f.fromCityAr.includes(searchParams.from)) &&
          (!searchParams.to || f.toCityAr.includes(searchParams.to))
      );
      if (match.length > 0) {
        list = match;
      }
    }

    if (stopsFilter === 'direct') {
      list = list.filter((f) => f.stops === 0);
    } else if (stopsFilter === 'one') {
      list = list.filter((f) => f.stops >= 1);
    }

    list.sort((a, b) => {
      if (sortBy === 'price') {
        const pa = cabin === 'business' ? a.businessPriceDzd : a.priceDzd;
        const pb = cabin === 'business' ? b.businessPriceDzd : b.priceDzd;
        return pa - pb;
      }
      return a.durationMinutes - b.durationMinutes;
    });

    return list;
  }, [searchParams, stopsFilter, sortBy, cabin]);

  const handleConfirmBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFlight) return;
    const nextErrors: Record<string, string> = {};

    if (fullName.trim().length < 3) {
      nextErrors.fullName = 'يرجى إدخال الاسم الكامل مطابقًا لجواز السفر.';
    }
    if (!validatePhone(phone)) {
      nextErrors.phone = 'يرجى إدخال رقم هاتف صحيح.';
    }
    if (!validateEmail(email)) {
      nextErrors.email = 'يرجى إدخال بريد إلكتروني صحيح.';
    }
    if (passport.trim().length < 6) {
      nextErrors.passport = 'يرجى إدخال رقم جواز السفر (6 خانات على الأقل).';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      onToast('error', 'يرجى تصحيح الحقول المطلوبة لإتمام حجز التذكرة.');
      return;
    }

    const unitPrice =
      cabin === 'business' ? selectedFlight.businessPriceDzd : selectedFlight.priceDzd;
    const totalDzd = unitPrice * paxCount;
    const ref = generateReferenceCode('FLT');

    const booking: BookingRecord = {
      id: `bk-${Date.now()}`,
      referenceCode: ref,
      type: 'flight',
      titleAr: `${selectedFlight.fromCityAr} (${selectedFlight.fromCode}) ← ${selectedFlight.toCityAr} (${selectedFlight.toCode})`,
      subtitleAr: `${selectedFlight.airlineAr} · ${selectedFlight.flightNumber} · ${
        cabin === 'business' ? 'درجة رجال الأعمال' : 'درجة اقتصادية'
      }`,
      travelDate: searchParams?.departDate || '2027-01-18',
      travelersCount: paxCount,
      totalDzd,
      status: paymentMethod === 'الدفع نقدًا في الوكالة' ? 'pending_payment' : 'confirmed',
      customerName: fullName.trim(),
      customerPhone: phone.trim(),
      customerEmail: email.trim(),
      paymentMethodAr: paymentMethod,
      createdAt: new Date().toISOString().slice(0, 10),
      details: [
        `الإقلاع: ${selectedFlight.departTime} — الوصول: ${selectedFlight.arriveTime}`,
        selectedFlight.stops === 0
          ? 'رحلة مباشرة بدون توقف'
          : `توقف واحد في ${selectedFlight.stopCityAr}`,
        `الأمتعة: ${selectedFlight.baggageAr}`,
        `رقم جواز السفر: ${passport.trim()}`,
      ],
    };

    onCreateBooking(booking);
    setSelectedFlight(null);
    setFullName('');
    setPhone('');
    setEmail('');
    setPassport('');
    setErrors({});
    onToast('success', `تم تأكيد حجز الرحلة بنجاح برقم مرجع ${ref}`);
  };

  return (
    <section id="flights" className="py-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 scroll-mt-20">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0F2942]">
            {t.sections.flightsTitle}
          </h2>
          <p className="text-sm sm:text-base text-slate-600 mt-1.5">
            {searchParams
              ? `${searchParams.from} ← ${searchParams.to} · ${formatDateAr(
                  searchParams.departDate,
                  locale
                )} · ${paxCount} مسافر · ${
                  cabin === 'business' ? 'درجة رجال الأعمال' : 'درجة اقتصادية'
                }`
              : t.sections.flightsSubtitle}
          </p>
        </div>

        {/* Filter & Sort Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
            {(
              [
                { id: 'all', label: 'الكل' },
                { id: 'direct', label: 'مباشرة' },
                { id: 'one', label: 'توقف واحد' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setStopsFilter(opt.id)}
                className={`px-3 py-1.5 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                  stopsFilter === opt.id
                    ? 'bg-white text-[#0F2942] shadow-sm'
                    : 'text-slate-600 hover:text-[#0F2942]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5">
            <SlidersHorizontal className="w-3.5 h-3.5 text-slate-500" />
            <select
              aria-label="ترتيب نتائج الرحلات"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'price' | 'duration')}
              className="text-xs sm:text-sm font-medium text-[#0F2942] bg-transparent outline-none cursor-pointer"
            >
              <option value="price">الأقل سعرًا</option>
              <option value="duration">الأقصر مدة</option>
            </select>
          </div>
        </div>
      </div>

      {/* Loading skeleton */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-32 rounded-2xl bg-white border border-slate-200 p-6 animate-pulse flex items-center justify-between gap-6"
            >
              <div className="space-y-3 flex-1">
                <div className="h-4 w-40 bg-slate-200 rounded" />
                <div className="h-6 w-72 bg-slate-200 rounded" />
              </div>
              <div className="h-10 w-32 bg-slate-200 rounded-xl" />
            </div>
          ))}
        </div>
      ) : filteredFlights.length === 0 ? (
        <div className="rounded-2xl bg-white border border-slate-200 p-10 text-center">
          <Plane className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <p className="text-base font-semibold text-[#0F2942]">
            لا توجد رحلات مطابقة لخيار التصفية الحالي
          </p>
          <button
            type="button"
            onClick={() => setStopsFilter('all')}
            className="mt-4 px-5 py-2 rounded-xl bg-[#0F2942] text-white text-sm font-medium cursor-pointer"
          >
            عرض جميع الرحلات
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredFlights.map((flight) => {
            const unitPrice =
              cabin === 'business' ? flight.businessPriceDzd : flight.priceDzd;
            return (
              <article
                key={flight.id}
                className="rounded-2xl bg-white border border-slate-200/80 hover:border-[#D4AF37]/70 p-5 sm:p-6 transition-colors shadow-[0_2px_12px_rgba(15,41,66,0.03)]"
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                  {/* Airline & metadata */}
                  <div className="flex items-center gap-3.5 lg:w-56 shrink-0">
                    <div className="w-11 h-11 rounded-xl bg-[#0F2942] text-[#D4AF37] font-display font-bold text-sm flex items-center justify-center shrink-0 tabular-nums">
                      {flight.airlineCode}
                    </div>
                    <div>
                      <h3 className="text-sm sm:text-base font-bold text-[#0F2942]">
                        {flight.airlineAr}
                      </h3>
                      <p className="text-xs text-slate-500 tabular-nums">
                        {flight.flightNumber} ·{' '}
                        {flight.refundable ? 'قابلة للاسترجاع' : 'غير قابلة للاسترجاع'}
                      </p>
                    </div>
                  </div>

                  {/* Route & timing */}
                  <div className="flex-1 flex items-center justify-between gap-4 sm:gap-8">
                    <div className="text-start">
                      <div className="font-display text-xl sm:text-2xl font-bold text-[#0F2942] tabular-nums">
                        {flight.departTime}
                      </div>
                      <div className="text-xs sm:text-sm text-slate-600">
                        {flight.fromCityAr} ({flight.fromCode})
                      </div>
                    </div>

                    <div className="flex-1 max-w-[200px] text-center">
                      <div className="text-xs text-slate-500 mb-1.5 flex items-center justify-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        <span>{flight.durationLabelAr}</span>
                      </div>
                      <div className="relative h-px bg-slate-300 my-1">
                        <ArrowLeft className="w-3.5 h-3.5 text-[#0F2942] bg-white px-0.5 absolute start-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rtl:translate-x-1/2 ltr:rotate-180" />
                      </div>
                      <div
                        className={`text-xs font-medium mt-1.5 ${
                          flight.stops === 0 ? 'text-[#059669]' : 'text-amber-700'
                        }`}
                      >
                        {flight.stops === 0
                          ? 'مباشرة بدون توقف'
                          : `توقف واحد · ${flight.stopCityAr}`}
                      </div>
                    </div>

                    <div className="text-end">
                      <div className="font-display text-xl sm:text-2xl font-bold text-[#0F2942] tabular-nums">
                        {flight.arriveTime}
                      </div>
                      <div className="text-xs sm:text-sm text-slate-600">
                        {flight.toCityAr} ({flight.toCode})
                      </div>
                    </div>
                  </div>

                  {/* Price & CTA */}
                  <div className="flex items-center justify-between lg:flex-col lg:items-end gap-2 lg:border-s lg:border-slate-100 lg:ps-6 lg:w-52 shrink-0">
                    <div className="text-start lg:text-end">
                      <div className="text-xs text-slate-500">
                        سعر التذكرة للمسافر
                      </div>
                      <div className="font-display text-2xl font-bold text-[#0F2942] tabular-nums">
                        {formatPrice(unitPrice, currency, locale)}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedFlight(flight)}
                      className="px-5 py-2.5 rounded-xl bg-[#0F2942] hover:bg-[#1A3B5C] text-white text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
                    >
                      اختر الرحلة
                    </button>
                  </div>
                </div>

                {/* Quiet inline metadata footer */}
                <div className="mt-4 pt-3.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1.5">
                    <Luggage className="w-3.5 h-3.5 text-[#D4AF37]" />
                    {flight.baggageAr}
                  </span>
                  <span className="tabular-nums">
                    متبقٍ {flight.seatsLeft} مقاعد بهذا السعر
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Booking Checkout Slide-over Drawer */}
      {selectedFlight && (
        <div
          className="fixed inset-0 z-50 bg-[#091B2E]/60 backdrop-blur-sm flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="إتمام حجز التذكرة"
          onClick={() => setSelectedFlight(null)}
        >
          <div
            className="w-full max-w-lg bg-white h-full overflow-y-auto shadow-2xl p-6 flex flex-col justify-between"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-slate-200">
                <div>
                  <h3 className="font-display text-xl font-bold text-[#0F2942]">
                    إتمام حجز تذكرة الطيران
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                    {selectedFlight.airlineAr} · {selectedFlight.flightNumber}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedFlight(null)}
                  className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
                  aria-label="إغلاق"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Trip summary */}
              <div className="my-5 p-4 rounded-xl bg-slate-50 space-y-2">
                <div className="flex items-center justify-between text-sm font-bold text-[#0F2942]">
                  <span>
                    {selectedFlight.fromCityAr} ({selectedFlight.fromCode}) ←{' '}
                    {selectedFlight.toCityAr} ({selectedFlight.toCode})
                  </span>
                  <span className="tabular-nums">{selectedFlight.departTime}</span>
                </div>
                <div className="text-xs text-slate-600 flex flex-wrap gap-x-3 gap-y-1">
                  <span>{selectedFlight.durationLabelAr}</span>
                  <span>·</span>
                  <span>
                    {cabin === 'business' ? 'درجة رجال الأعمال' : 'درجة اقتصادية'}
                  </span>
                  <span>·</span>
                  <span className="tabular-nums">{paxCount} مسافر</span>
                </div>
                <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-sm">
                  <span className="text-slate-600">الإجمالي شامل الضرائب</span>
                  <span className="font-display text-lg font-bold text-[#0F2942] tabular-nums">
                    {formatPrice(
                      (cabin === 'business'
                        ? selectedFlight.businessPriceDzd
                        : selectedFlight.priceDzd) * paxCount,
                      currency,
                      locale
                    )}
                  </span>
                </div>
              </div>

              <form id="flight-checkout-form" onSubmit={handleConfirmBooking} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[#0F2942] mb-1.5">
                    الاسم الكامل (مطابق لجواز السفر)
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="مثال: أمين بن علي"
                    className="w-full h-11 rounded-xl border border-slate-200 px-3.5 text-sm outline-none focus:border-[#0F2942]"
                  />
                  {errors.fullName && (
                    <p className="text-xs text-red-600 mt-1">{errors.fullName}</p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#0F2942] mb-1.5">
                      رقم الهاتف
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="0550 00 00 00"
                      className="w-full h-11 rounded-xl border border-slate-200 px-3.5 text-sm tabular-nums outline-none focus:border-[#0F2942]"
                    />
                    {errors.phone && (
                      <p className="text-xs text-red-600 mt-1">{errors.phone}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#0F2942] mb-1.5">
                      رقم جواز السفر
                    </label>
                    <input
                      type="text"
                      value={passport}
                      onChange={(e) => setPassport(e.target.value)}
                      placeholder="308419205"
                      className="w-full h-11 rounded-xl border border-slate-200 px-3.5 text-sm tabular-nums outline-none focus:border-[#0F2942]"
                    />
                    {errors.passport && (
                      <p className="text-xs text-red-600 mt-1">{errors.passport}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0F2942] mb-1.5">
                    البريد الإلكتروني (لاستلام التذكرة الإلكترونية)
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full h-11 rounded-xl border border-slate-200 px-3.5 text-sm outline-none focus:border-[#0F2942]"
                  />
                  {errors.email && (
                    <p className="text-xs text-red-600 mt-1">{errors.email}</p>
                  )}
                </div>

                <div>
                  <span className="block text-xs font-semibold text-[#0F2942] mb-2">
                    طريقة الدفع المفضلة
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {PAYMENT_METHODS.map((method) => (
                      <button
                        key={method}
                        type="button"
                        onClick={() => setPaymentMethod(method)}
                        className={`flex items-center justify-between px-3 py-2.5 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
                          paymentMethod === method
                            ? 'border-[#0F2942] bg-[#0F2942]/5 text-[#0F2942]'
                            : 'border-slate-200 text-slate-600 hover:border-slate-300'
                        }`}
                      >
                        <span>{method}</span>
                        {paymentMethod === method && (
                          <Check className="w-3.5 h-3.5 text-[#059669]" />
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              </form>
            </div>

            <div className="pt-5 mt-6 border-t border-slate-200 space-y-2.5">
              <button
                type="submit"
                form="flight-checkout-form"
                className="w-full h-12 rounded-xl bg-[#D4AF37] hover:bg-[#B8921F] text-[#0F2942] font-bold text-sm transition-colors cursor-pointer"
              >
                تأكيد الحجز وإصدار رقم المرجع
              </button>
              <p className="text-xs text-slate-500 flex items-center justify-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#059669]" />
                معاملة محمية بدون رسوم خفية
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
