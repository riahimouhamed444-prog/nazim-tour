import { useState } from 'react';
import {
  Building2,
  Calendar,
  Check,
  MapPin,
  Minus,
  Plane,
  Plus,
  UserCheck,
  Utensils,
  X,
} from 'lucide-react';
import { IMAGES, PAYMENT_METHODS, UMRAH_PACKAGES } from '../data/mockData';
import { TRANSLATIONS } from '../data/i18n';
import { BookingRecord, Currency, Locale, RoomOccupancy, UmrahPackage } from '../types';
import {
  formatDateAr,
  formatPrice,
  generateReferenceCode,
  validateEmail,
  validatePhone,
} from '../utils/format';
import { SafeImage } from './SafeImage';

interface UmrahSectionProps {
  locale: Locale;
  currency: Currency;
  highlightTier: string;
  onCreateBooking: (booking: BookingRecord) => void;
  onToast: (type: 'success' | 'error' | 'info', msg: string) => void;
}

const OCCUPANCY_LABELS: { id: RoomOccupancy; labelAr: string }[] = [
  { id: 'quad', labelAr: 'غرفة رباعية' },
  { id: 'triple', labelAr: 'غرفة ثلاثية' },
  { id: 'double', labelAr: 'غرفة ثنائية' },
  { id: 'single', labelAr: 'غرفة فردية' },
];

export function UmrahSection({
  locale,
  currency,
  highlightTier,
  onCreateBooking,
  onToast,
}: UmrahSectionProps) {
  const t = TRANSLATIONS[locale];
  const [occupancy, setOccupancy] = useState<RoomOccupancy>('quad');
  const [pilgrims, setPilgrims] = useState(2);
  const [activePackage, setActivePackage] = useState<UmrahPackage | null>(null);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [paymentMethod, setPaymentMethod] = useState(PAYMENT_METHODS[0]);

  const handleConfirmUmrah = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePackage) return;

    if (fullName.trim().length < 3 || !validatePhone(phone) || !validateEmail(email)) {
      onToast('error', 'يرجى إدخال بيانات المعتمر بشكل صحيح لإتمام التسجيل.');
      return;
    }

    const occLabel =
      OCCUPANCY_LABELS.find((o) => o.id === occupancy)?.labelAr || 'غرفة رباعية';
    const totalDzd = activePackage.pricesDzd[occupancy] * pilgrims;
    const ref = generateReferenceCode('UMR');

    onCreateBooking({
      id: `bk-${Date.now()}`,
      referenceCode: ref,
      type: 'umrah',
      titleAr: `${activePackage.nameAr} — ${occLabel}`,
      subtitleAr: `${activePackage.durationAr} · ${activePackage.airlineAr}`,
      travelDate: activePackage.departureDate,
      travelersCount: pilgrims,
      totalDzd,
      status: paymentMethod === 'الدفع نقدًا في الوكالة' ? 'pending_payment' : 'confirmed',
      customerName: fullName.trim(),
      customerPhone: phone.trim(),
      customerEmail: email.trim(),
      paymentMethodAr: paymentMethod,
      createdAt: new Date().toISOString().slice(0, 10),
      details: [
        `مكة المكرمة: ${activePackage.makkahHotelAr}`,
        `المدينة المنورة: ${activePackage.madinahHotelAr}`,
        activePackage.distanceToHaramAr,
        activePackage.guideAr,
      ],
    });

    setActivePackage(null);
    setFullName('');
    setPhone('');
    setEmail('');
    onToast('success', `تقبل الله طاعتكم! تم تسجيل طلب العمرة برقم مرجع ${ref}`);
  };

  return (
    <section
      id="umrah"
      className="relative py-16 lg:py-20 bg-[#091B2E] text-white umrah-pattern overflow-hidden scroll-mt-20"
    >
      {/* Ambient sacred header banner */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-2xl overflow-hidden mb-10 border border-[#D4AF37]/25">
          <div className="relative h-64 sm:h-72">
            <SafeImage
              src={IMAGES.umrah}
              alt="المسجد الحرام بمكة المكرمة"
              className="w-full h-full object-cover object-center"
              fallbackTitle="برامج العمرة مع Nazim Tour"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#091B2E] via-[#091B2E]/60 to-transparent" />
            <div className="absolute inset-0 flex flex-col justify-end p-6 sm:p-10">
              <p className="text-xs sm:text-sm font-semibold text-[#D4AF37] mb-2">
                رحلات إيمانية بإشراف كامل ومرافقة دينية متخصصة
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold headline-balance">
                {t.sections.umrahTitle}
              </h2>
              <p className="text-sm sm:text-base text-slate-200 max-w-2xl mt-2">
                {t.sections.umrahSubtitle}
              </p>
            </div>
          </div>
        </div>

        {/* Interactive Room Type Price Calculator */}
        <div className="rounded-2xl bg-white/[0.06] border border-white/15 p-4 sm:p-5 mb-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs sm:text-sm font-semibold text-[#D4AF37] me-2">
              حاسبة نوع الغرفة:
            </span>
            {OCCUPANCY_LABELS.map((occ) => (
              <button
                key={occ.id}
                type="button"
                onClick={() => setOccupancy(occ.id)}
                className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  occupancy === occ.id
                    ? 'bg-[#059669] text-white'
                    : 'bg-white/10 text-slate-200 hover:bg-white/20'
                }`}
              >
                {occ.labelAr}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="text-xs sm:text-sm text-slate-300">عدد المعتمرين:</span>
            <div className="flex items-center gap-2 bg-white/10 rounded-xl p-1">
              <button
                type="button"
                onClick={() => setPilgrims((p) => Math.max(1, p - 1))}
                className="w-8 h-8 rounded-lg hover:bg-white/15 flex items-center justify-center cursor-pointer"
                aria-label="إنقاص عدد المعتمرين"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="w-6 text-center text-sm font-bold tabular-nums">
                {pilgrims}
              </span>
              <button
                type="button"
                onClick={() => setPilgrims((p) => Math.min(10, p + 1))}
                className="w-8 h-8 rounded-lg hover:bg-white/15 flex items-center justify-center cursor-pointer"
                aria-label="زيادة عدد المعتمرين"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* 3 Tiered Umrah Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {UMRAH_PACKAGES.map((pkg) => {
            const isVip = pkg.tier === 'vip';
            const isHighlighted = highlightTier === pkg.tier;
            const unitPrice = pkg.pricesDzd[occupancy];
            const totalPrice = unitPrice * pilgrims;

            return (
              <article
                key={pkg.id}
                className={`rounded-2xl p-6 flex flex-col border transition-colors ${
                  isVip
                    ? 'bg-gradient-to-b from-[#13314F] to-[#0D2339] border-[#D4AF37]/60'
                    : isHighlighted
                    ? 'bg-white/[0.09] border-[#059669]'
                    : 'bg-white/[0.05] border-white/15'
                }`}
              >
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div>
                    <p
                      className={`text-xs font-semibold mb-1 ${
                        isVip ? 'text-[#D4AF37]' : 'text-[#34D399]'
                      }`}
                    >
                      {pkg.durationAr}
                    </p>
                    <h3 className="font-display text-xl font-bold text-white">
                      {pkg.nameAr}
                    </h3>
                  </div>
                  <span className="text-xs text-slate-300 tabular-nums whitespace-nowrap">
                    متبقٍ {pkg.remainingSeats} مقاعد
                  </span>
                </div>

                <p className="text-sm text-slate-300 mb-5 leading-relaxed">{pkg.subtitleAr}</p>

                {/* Key Umrah Details */}
                <dl className="space-y-3 text-xs sm:text-sm pb-5 mb-5 border-b border-white/15">
                  <div className="flex items-start gap-2.5">
                    <Building2 className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5" />
                    <div>
                      <dt className="text-slate-400 text-xs">فندق مكة المكرمة</dt>
                      <dd className="text-white font-medium">{pkg.makkahHotelAr}</dd>
                      <dd className="text-[#34D399] text-xs mt-0.5">{pkg.distanceToHaramAr}</dd>
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <MapPin className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5" />
                    <div>
                      <dt className="text-slate-400 text-xs">فندق المدينة المنورة</dt>
                      <dd className="text-white font-medium">{pkg.madinahHotelAr}</dd>
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Plane className="w-4 h-4 text-[#D4AF37] shrink-0" />
                    <span className="text-slate-200">{pkg.airlineAr}</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <UserCheck className="w-4 h-4 text-[#D4AF37] shrink-0" />
                    <span className="text-slate-200">{pkg.guideAr}</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Utensils className="w-4 h-4 text-[#D4AF37] shrink-0" />
                    <span className="text-slate-200">{pkg.mealsAr}</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Calendar className="w-4 h-4 text-[#D4AF37] shrink-0" />
                    <span className="text-slate-200 tabular-nums">
                      المغادرة: {formatDateAr(pkg.departureDate, locale)}
                    </span>
                  </div>
                </dl>

                <ul className="space-y-2 mb-6">
                  {pkg.featuresAr.map((feat) => (
                    <li key={feat} className="text-xs text-slate-300 flex items-start gap-2">
                      <Check className="w-3.5 h-3.5 text-[#34D399] shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-auto pt-4 border-t border-white/15 space-y-4">
                  <div className="flex items-end justify-between gap-2">
                    <div>
                      <span className="block text-xs text-slate-400">
                        للفرد ({OCCUPANCY_LABELS.find((o) => o.id === occupancy)?.labelAr})
                      </span>
                      <span className="font-display text-2xl font-bold text-[#D4AF37] tabular-nums">
                        {formatPrice(unitPrice, currency, locale)}
                      </span>
                    </div>
                    <div className="text-end">
                      <span className="block text-xs text-slate-400 tabular-nums">
                        إجمالي ({pilgrims} معتمر)
                      </span>
                      <span className="text-sm font-bold text-white tabular-nums">
                        {formatPrice(totalPrice, currency, locale)}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setActivePackage(pkg)}
                    className={`w-full py-3 rounded-xl text-sm font-bold transition-colors cursor-pointer ${
                      isVip
                        ? 'bg-[#D4AF37] hover:bg-[#B8921F] text-[#091B2E]'
                        : 'bg-[#059669] hover:bg-[#047857] text-white'
                    }`}
                  >
                    احجز هذه الباقة
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Umrah Booking Modal */}
      {activePackage && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setActivePackage(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-white text-[#0F2942] shadow-2xl p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200">
              <div>
                <p className="text-xs font-semibold text-[#059669]">تسجيل عمرة</p>
                <h3 className="font-display text-xl font-bold">{activePackage.nameAr}</h3>
              </div>
              <button
                type="button"
                onClick={() => setActivePackage(null)}
                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
                aria-label="إغلاق"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="my-4 p-4 rounded-xl bg-emerald-50/60 border border-emerald-200/70 text-sm space-y-1">
              <div className="font-semibold">
                {OCCUPANCY_LABELS.find((o) => o.id === occupancy)?.labelAr} · {pilgrims} معتمر
              </div>
              <div className="text-xs text-slate-600">
                المغادرة: {formatDateAr(activePackage.departureDate, locale)}
              </div>
              <div className="font-display text-xl font-bold text-[#059669] pt-1 tabular-nums">
                الإجمالي: {formatPrice(activePackage.pricesDzd[occupancy] * pilgrims, currency, locale)}
              </div>
            </div>

            <form onSubmit={handleConfirmUmrah} className="space-y-3.5">
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="الاسم الكامل للمعتمر المسؤول"
                className="w-full h-11 rounded-xl border border-slate-200 px-3.5 text-sm outline-none focus:border-[#059669]"
              />
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="رقم الهاتف للتواصل"
                className="w-full h-11 rounded-xl border border-slate-200 px-3.5 text-sm tabular-nums outline-none focus:border-[#059669]"
              />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="البريد الإلكتروني"
                className="w-full h-11 rounded-xl border border-slate-200 px-3.5 text-sm outline-none focus:border-[#059669]"
              />
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-full h-11 rounded-xl border border-slate-200 px-3.5 text-sm outline-none"
              >
                {PAYMENT_METHODS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                className="w-full h-12 rounded-xl bg-[#059669] hover:bg-[#047857] text-white font-bold text-sm transition-colors cursor-pointer"
              >
                تأكيد تسجيل العمرة
              </button>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
