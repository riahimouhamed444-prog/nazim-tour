import { useMemo, useState } from 'react';
import { Check, MapPin, Star, X } from 'lucide-react';
import { HOTELS_DATA, PAYMENT_METHODS } from '../data/mockData';
import { TRANSLATIONS } from '../data/i18n';
import { BookingRecord, Currency, HotelItem, HotelRoomOption, Locale } from '../types';
import {
  formatPrice,
  generateReferenceCode,
  validateEmail,
  validatePhone,
} from '../utils/format';
import { SafeImage } from './SafeImage';

interface HotelsSectionProps {
  locale: Locale;
  currency: Currency;
  hotelQuery: { city: string; checkIn: string; checkOut: string; rooms: number; guests: number } | null;
  onCreateBooking: (booking: BookingRecord) => void;
  onToast: (type: 'success' | 'error' | 'info', msg: string) => void;
}

const AMENITY_FILTERS = ['واي فاي مجاني', 'مسبح لا متناهي', 'مواصلات للمطار', 'قرب الحرم', 'شاطئ خاص'];

export function HotelsSection({
  locale,
  currency,
  hotelQuery,
  onCreateBooking,
  onToast,
}: HotelsSectionProps) {
  const t = TRANSLATIONS[locale];
  const [minStars, setMinStars] = useState<number>(0);
  const [onlyFreeCancel, setOnlyFreeCancel] = useState(false);
  const [onlyBreakfast, setOnlyBreakfast] = useState(false);
  const [maxPrice, setMaxPrice] = useState<number>(50000);
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);

  // Modal state
  const [activeHotel, setActiveHotel] = useState<HotelItem | null>(null);
  const [selectedRoom, setSelectedRoom] = useState<HotelRoomOption | null>(null);
  const [guestName, setGuestName] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [paymentMethod, setPaymentMethod] = useState(PAYMENT_METHODS[0]);
  const [nights, setNights] = useState(4);

  const toggleAmenity = (amenity: string) => {
    setSelectedAmenities((prev) =>
      prev.includes(amenity) ? prev.filter((a) => a !== amenity) : [...prev, amenity]
    );
  };

  const filteredHotels = useMemo(() => {
    return HOTELS_DATA.filter((h) => {
      if (hotelQuery?.city && !h.cityAr.includes(hotelQuery.city.trim()) && !h.countryAr.includes(hotelQuery.city.trim())) {
        return false;
      }
      if (minStars > 0 && h.stars < minStars) return false;
      if (onlyFreeCancel && !h.freeCancellation) return false;
      if (onlyBreakfast && !h.breakfastIncluded) return false;
      if (h.pricePerNightDzd > maxPrice) return false;
      if (selectedAmenities.length > 0 && !selectedAmenities.every((a) => h.amenitiesAr.includes(a))) {
        return false;
      }
      return true;
    });
  }, [hotelQuery, minStars, onlyFreeCancel, onlyBreakfast, maxPrice, selectedAmenities]);

  const openHotelModal = (hotel: HotelItem) => {
    setActiveHotel(hotel);
    setSelectedRoom(hotel.rooms[0]);
  };

  const handleBookRoom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeHotel || !selectedRoom) return;

    if (guestName.trim().length < 3 || !validatePhone(guestPhone) || !validateEmail(guestEmail)) {
      onToast('error', 'يرجى التأكد من صحة الاسم الكامل ورقم الهاتف والبريد الإلكتروني.');
      return;
    }

    const roomsCount = hotelQuery?.rooms || 1;
    const totalDzd = selectedRoom.pricePerNightDzd * nights * roomsCount;
    const ref = generateReferenceCode('HTL');

    onCreateBooking({
      id: `bk-${Date.now()}`,
      referenceCode: ref,
      type: 'hotel',
      titleAr: `${activeHotel.nameAr} — ${activeHotel.cityAr}`,
      subtitleAr: `${selectedRoom.nameAr} · ${nights} ليالي · ${roomsCount} غرفة`,
      travelDate: hotelQuery?.checkIn || '2027-01-18',
      travelersCount: hotelQuery?.guests || 2,
      totalDzd,
      status: paymentMethod === 'الدفع نقدًا في الوكالة' ? 'pending_payment' : 'confirmed',
      customerName: guestName.trim(),
      customerPhone: guestPhone.trim(),
      customerEmail: guestEmail.trim(),
      paymentMethodAr: paymentMethod,
      createdAt: new Date().toISOString().slice(0, 10),
      details: [
        `نظام الإقامة: ${selectedRoom.mealPlanAr}`,
        `الموقع: ${activeHotel.districtAr}`,
        activeHotel.freeCancellation ? 'شامل الإلغاء المجاني' : 'حجز غير قابل للاسترداد',
      ],
    });

    setActiveHotel(null);
    setGuestName('');
    setGuestPhone('');
    setGuestEmail('');
    onToast('success', `تم حجز غرفتك في ${activeHotel.nameAr} برقم مرجع ${ref}`);
  };

  return (
    <section id="hotels" className="py-16 bg-white border-y border-slate-200/70 scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0F2942]">
            {t.sections.hotelsTitle}
          </h2>
          <p className="text-sm sm:text-base text-slate-600 mt-1.5">
            {hotelQuery?.city
              ? `نتائج الإقامة في ${hotelQuery.city} · ${hotelQuery.rooms} غرفة · ${hotelQuery.guests} نزلاء`
              : t.sections.hotelsSubtitle}
          </p>
        </div>

        {/* Interactive filter bar */}
        <div className="rounded-2xl bg-[#F8FAFC] border border-slate-200/80 p-4 sm:p-5 mb-8 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-slate-500 me-1">عدد النجوم:</span>
              {[0, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setMinStars(star)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    minStars === star
                      ? 'bg-[#0F2942] text-white'
                      : 'bg-white border border-slate-200 text-slate-600 hover:border-[#0F2942]'
                  }`}
                >
                  {star === 0 ? 'الكل' : `${star} نجوم فأكثر`}
                </button>
              ))}

              <button
                type="button"
                onClick={() => setOnlyFreeCancel((p) => !p)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  onlyFreeCancel
                    ? 'bg-[#059669] text-white'
                    : 'bg-white border border-slate-200 text-slate-600 hover:border-[#059669]'
                }`}
              >
                إلغاء مجاني
              </button>

              <button
                type="button"
                onClick={() => setOnlyBreakfast((p) => !p)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  onlyBreakfast
                    ? 'bg-[#D4AF37] text-[#0F2942]'
                    : 'bg-white border border-slate-200 text-slate-600 hover:border-[#D4AF37]'
                }`}
              >
                شامل الإفطار
              </button>
            </div>

            <div className="flex items-center gap-3 min-w-[220px]">
              <label htmlFor="hotel-max-price" className="text-xs font-semibold text-slate-600 whitespace-nowrap">
                الحد الأقصى:
              </label>
              <input
                id="hotel-max-price"
                type="range"
                min={14000}
                max={50000}
                step={2000}
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-28 sm:w-36 accent-[#0F2942] cursor-pointer"
              />
              <span className="text-xs font-bold text-[#0F2942] tabular-nums whitespace-nowrap">
                {formatPrice(maxPrice, currency, locale)}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-200/70">
            <span className="text-xs font-semibold text-slate-500 me-1">المرافق:</span>
            {AMENITY_FILTERS.map((am) => {
              const active = selectedAmenities.includes(am);
              return (
                <button
                  key={am}
                  type="button"
                  onClick={() => toggleAmenity(am)}
                  className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#0F2942]/10 text-[#0F2942] font-semibold'
                      : 'text-slate-600 hover:bg-slate-200/60'
                  }`}
                >
                  {am}
                </button>
              );
            })}
          </div>
        </div>

        {/* Hotels grid */}
        {filteredHotels.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 p-10 text-center">
            <p className="font-semibold text-[#0F2942]">
              لا توجد فنادق مطابقة لجميع شروط التصفية الحالية
            </p>
            <button
              type="button"
              onClick={() => {
                setMinStars(0);
                setOnlyFreeCancel(false);
                setOnlyBreakfast(false);
                setMaxPrice(50000);
                setSelectedAmenities([]);
              }}
              className="mt-4 px-5 py-2 rounded-xl bg-[#0F2942] text-white text-sm font-medium cursor-pointer"
            >
              إعادة ضبط الفلاتر
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredHotels.map((hotel) => (
              <article
                key={hotel.id}
                className="group rounded-2xl bg-white border border-slate-200/80 overflow-hidden flex flex-col hover:shadow-lg transition-shadow"
              >
                <div className="relative h-52 overflow-hidden">
                  <SafeImage
                    src={hotel.image}
                    alt={hotel.nameAr}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    fallbackTitle={hotel.nameAr}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#091B2E]/70 via-transparent to-transparent" />
                  <div className="absolute bottom-3 start-4 end-4 flex items-center justify-between text-white text-xs font-medium">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#D4AF37]" />
                      {hotel.cityAr}، {hotel.countryAr}
                    </span>
                    <span className="tabular-nums font-semibold">
                      {hotel.rating} / 5 ({hotel.reviewsCount})
                    </span>
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col">
                  <div className="flex items-center gap-0.5 text-[#D4AF37] mb-1.5" aria-label={`${hotel.stars} نجوم`}>
                    {Array.from({ length: hotel.stars }).map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-current" />
                    ))}
                  </div>

                  <h3 className="font-display text-lg font-bold text-[#0F2942] mb-1">
                    {hotel.nameAr}
                  </h3>
                  <p className="text-xs text-slate-500 mb-3">{hotel.districtAr}</p>
                  <p className="text-sm text-slate-600 leading-relaxed mb-4 line-clamp-2">
                    {hotel.descriptionAr}
                  </p>

                  <div className="text-xs text-slate-600 flex flex-wrap gap-x-2 gap-y-1 mb-5">
                    {hotel.freeCancellation && (
                      <span className="text-[#059669] font-medium">إلغاء مجاني</span>
                    )}
                    {hotel.freeCancellation && hotel.breakfastIncluded && <span>·</span>}
                    {hotel.breakfastIncluded && (
                      <span className="font-medium text-[#0F2942]">شامل الإفطار</span>
                    )}
                  </div>

                  <div className="mt-auto pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                    <div>
                      <span className="block text-xs text-slate-500">ابتداءً من / الليلة</span>
                      <span className="font-display text-xl font-bold text-[#0F2942] tabular-nums">
                        {formatPrice(hotel.pricePerNightDzd, currency, locale)}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => openHotelModal(hotel)}
                      className="px-4 py-2.5 rounded-xl bg-[#0F2942] hover:bg-[#1A3B5C] text-white text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
                    >
                      اختر الغرفة
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* Room Selection & Booking Modal */}
      {activeHotel && selectedRoom && (
        <div
          className="fixed inset-0 z-50 bg-[#091B2E]/65 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setActiveHotel(null)}
        >
          <div
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white shadow-2xl p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200">
              <div>
                <h3 className="font-display text-xl font-bold text-[#0F2942]">
                  {activeHotel.nameAr}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">{activeHotel.districtAr}</p>
              </div>
              <button
                type="button"
                onClick={() => setActiveHotel(null)}
                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
                aria-label="إغلاق"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="my-5 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-[#0F2942]">اختر نوع الغرفة</h4>
                <label className="inline-flex items-center gap-2 text-xs text-slate-600">
                  <span>عدد الليالي:</span>
                  <select
                    value={nights}
                    onChange={(e) => setNights(Number(e.target.value))}
                    className="rounded-lg border border-slate-200 px-2 py-1 text-xs font-semibold text-[#0F2942] tabular-nums"
                  >
                    {[2, 3, 4, 5, 7, 10].map((n) => (
                      <option key={n} value={n}>
                        {n} ليالي
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              {activeHotel.rooms.map((room) => {
                const isSelected = selectedRoom.id === room.id;
                return (
                  <button
                    key={room.id}
                    type="button"
                    onClick={() => setSelectedRoom(room)}
                    className={`w-full text-start p-4 rounded-xl border transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer ${
                      isSelected
                        ? 'border-[#0F2942] bg-[#0F2942]/[0.03]'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2 font-semibold text-sm text-[#0F2942]">
                        {isSelected && <Check className="w-4 h-4 text-[#059669]" />}
                        <span>{room.nameAr}</span>
                      </div>
                      <p className="text-xs text-slate-500 mt-1 tabular-nums">
                        {room.bedsAr} · {room.sizeSqm} م² · {room.mealPlanAr}
                      </p>
                    </div>
                    <div className="text-start sm:text-end shrink-0">
                      <div className="font-display text-lg font-bold text-[#0F2942] tabular-nums">
                        {formatPrice(room.pricePerNightDzd, currency, locale)}
                      </div>
                      <div className="text-xs text-slate-500">لليلة الواحدة</div>
                    </div>
                  </button>
                );
              })}
            </div>

            <form onSubmit={handleBookRoom} className="space-y-4 pt-4 border-t border-slate-200">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder="الاسم الكامل للنزيل"
                  className="h-11 rounded-xl border border-slate-200 px-3.5 text-sm outline-none focus:border-[#0F2942]"
                />
                <input
                  type="tel"
                  value={guestPhone}
                  onChange={(e) => setGuestPhone(e.target.value)}
                  placeholder="رقم الهاتف"
                  className="h-11 rounded-xl border border-slate-200 px-3.5 text-sm tabular-nums outline-none focus:border-[#0F2942]"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="email"
                  value={guestEmail}
                  onChange={(e) => setGuestEmail(e.target.value)}
                  placeholder="البريد الإلكتروني"
                  className="h-11 rounded-xl border border-slate-200 px-3.5 text-sm outline-none focus:border-[#0F2942]"
                />
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="h-11 rounded-xl border border-slate-200 px-3.5 text-sm text-[#0F2942] outline-none"
                >
                  {PAYMENT_METHODS.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-3">
                <div>
                  <span className="block text-xs text-slate-500 tabular-nums">
                    الإجمالي لـ {nights} ليالي
                  </span>
                  <span className="font-display text-2xl font-bold text-[#0F2942] tabular-nums">
                    {formatPrice(
                      selectedRoom.pricePerNightDzd * nights * (hotelQuery?.rooms || 1),
                      currency,
                      locale
                    )}
                  </span>
                </div>
                <button
                  type="submit"
                  className="px-7 py-3 rounded-xl bg-[#D4AF37] hover:bg-[#B8921F] text-[#0F2942] font-bold text-sm transition-colors cursor-pointer"
                >
                  تأكيد حجز الفندق
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
