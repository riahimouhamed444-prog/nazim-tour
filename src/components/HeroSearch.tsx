import { useState, useRef, useEffect } from 'react';
import {
  ArrowLeftRight,
  Building2,
  Calendar,
  Compass,
  FileCheck2,
  MapPin,
  Minus,
  MoonStar,
  Plane,
  Plus,
  Search,
  Trash2,
  Users,
} from 'lucide-react';
import { CITIES, IMAGES, VISA_DESTINATIONS } from '../data/mockData';
import { TRANSLATIONS } from '../data/i18n';
import {
  CabinClass,
  City,
  FlightSearchParams,
  Locale,
  MultiCitySegment,
  SearchTab,
  TripType,
} from '../types';
import { SafeImage } from './SafeImage';

interface HeroSearchProps {
  locale: Locale;
  activeTab: SearchTab;
  onTabChange: (tab: SearchTab) => void;
  onFlightSearch: (params: FlightSearchParams) => void;
  onHotelSearch: (query: { city: string; checkIn: string; checkOut: string; rooms: number; guests: number }) => void;
  onPackageSearch: (query: { destination: string; month: string }) => void;
  onVisaJump: (countryId: string, visaType: string) => void;
  onUmrahJump: (tier: string) => void;
}

function CityAutocomplete({
  label,
  value,
  placeholder,
  locale,
  onChange,
}: {
  label: string;
  value: string;
  placeholder: string;
  locale: Locale;
  onChange: (cityNameAr: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState(value);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setQuery(value);
  }, [value]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getCityDisplay = (city: City) =>
    locale === 'fr' ? city.nameFr : locale === 'en' ? city.nameEn : city.nameAr;

  const filtered = CITIES.filter((c) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      c.nameAr.includes(query.trim()) ||
      c.countryAr.includes(query.trim()) ||
      c.code.toLowerCase().includes(q) ||
      c.nameFr.toLowerCase().includes(q) ||
      c.nameEn.toLowerCase().includes(q)
    );
  });

  return (
    <div ref={wrapperRef} className="relative">
      <label className="block text-xs font-medium text-slate-500 mb-1.5">{label}</label>
      <div className="relative">
        <MapPin className="w-4 h-4 text-[#D4AF37] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={query}
          placeholder={placeholder}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            onChange(e.target.value);
            setOpen(true);
          }}
          className="w-full h-12 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-white focus:bg-white focus:border-[#0F2942] ps-9 pe-3 text-sm font-medium text-[#0F2942] placeholder:text-slate-400 transition-colors outline-none"
        />
      </div>
      {open && (
        <ul className="absolute z-30 mt-1.5 w-full max-h-60 overflow-y-auto rounded-xl bg-white border border-slate-200 shadow-xl py-1.5">
          {filtered.length === 0 ? (
            <li className="px-3.5 py-2.5 text-sm text-slate-500">لا توجد مدينة مطابقة</li>
          ) : (
            filtered.map((city) => (
              <li key={city.code}>
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    setQuery(city.nameAr);
                    onChange(city.nameAr);
                    setOpen(false);
                  }}
                  className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-start hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  <div>
                    <div className="text-sm font-semibold text-[#0F2942]">
                      {getCityDisplay(city)}
                    </div>
                    <div className="text-xs text-slate-500">{city.airportAr}</div>
                  </div>
                  <span className="text-xs font-semibold text-[#0F2942]/70 tabular-nums">
                    {city.code}
                  </span>
                </button>
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  );
}

export function HeroSearch({
  locale,
  activeTab,
  onTabChange,
  onFlightSearch,
  onHotelSearch,
  onPackageSearch,
  onVisaJump,
  onUmrahJump,
}: HeroSearchProps) {
  const t = TRANSLATIONS[locale];

  // Flight state
  const [tripType, setTripType] = useState<TripType>('roundtrip');
  const [fromCity, setFromCity] = useState('الجزائر');
  const [toCity, setToCity] = useState('إسطنبول');
  const [departDate, setDepartDate] = useState('2027-01-18');
  const [returnDate, setReturnDate] = useState('2027-01-25');
  const [adults, setAdults] = useState(1);
  const [childrenCount, setChildrenCount] = useState(0);
  const [infants, setInfants] = useState(0);
  const [cabin, setCabin] = useState<CabinClass>('economy');
  const [paxOpen, setPaxOpen] = useState(false);
  const [flightError, setFlightError] = useState('');
  const [segments, setSegments] = useState<MultiCitySegment[]>([
    { id: 'seg-1', from: 'الجزائر', to: 'إسطنبول', date: '2027-01-18' },
    { id: 'seg-2', from: 'إسطنبول', to: 'دبي', date: '2027-01-23' },
  ]);

  // Hotel state
  const [hotelCity, setHotelCity] = useState('');
  const [checkIn, setCheckIn] = useState('2027-01-18');
  const [checkOut, setCheckOut] = useState('2027-01-23');
  const [rooms, setRooms] = useState(1);
  const [hotelGuests, setHotelGuests] = useState(2);
  const [hotelGuestsOpen, setHotelGuestsOpen] = useState(false);

  // Packages state
  const [pkgDestination, setPkgDestination] = useState('');
  const [pkgMonth, setPkgMonth] = useState('all');

  // Visa quick launcher state
  const [visaCountry, setVisaCountry] = useState(VISA_DESTINATIONS[0].id);
  const [visaType, setVisaType] = useState('tourist');

  // Umrah quick launcher state
  const [umrahTier, setUmrahTier] = useState('all');

  const tabs: { id: SearchTab; label: string; icon: typeof Plane }[] = [
    { id: 'flights', label: t.hero.tabs.flights, icon: Plane },
    { id: 'hotels', label: t.hero.tabs.hotels, icon: Building2 },
    { id: 'packages', label: t.hero.tabs.packages, icon: Compass },
    { id: 'visa', label: t.hero.tabs.visa, icon: FileCheck2 },
    { id: 'umrah', label: t.hero.tabs.umrah, icon: MoonStar },
  ];

  const totalPax = adults + childrenCount + infants;

  const handleSwapCities = () => {
    setFromCity(toCity);
    setToCity(fromCity);
  };

  const handleFlightSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFlightError('');

    if (tripType !== 'multicity') {
      if (!fromCity.trim() || !toCity.trim()) {
        setFlightError('يرجى تحديد مدينة المغادرة ومدينة الوصول.');
        return;
      }
      if (fromCity.trim() === toCity.trim()) {
        setFlightError('يجب أن تختلف مدينة الوصول عن مدينة المغادرة.');
        return;
      }
      if (!departDate) {
        setFlightError('يرجى اختيار تاريخ الذهاب.');
        return;
      }
      if (tripType === 'roundtrip' && returnDate && returnDate < departDate) {
        setFlightError('تاريخ العودة يجب أن يكون بعد تاريخ الذهاب.');
        return;
      }
    }

    onFlightSearch({
      tripType,
      from: fromCity,
      to: toCity,
      departDate,
      returnDate,
      segments,
      adults,
      children: childrenCount,
      infants,
      cabin,
    });
  };

  const addSegment = () => {
    if (segments.length >= 4) return;
    const last = segments[segments.length - 1];
    setSegments([
      ...segments,
      { id: `seg-${Date.now()}`, from: last?.to || 'الجزائر', to: 'المدينة المنورة', date: '2027-01-28' },
    ]);
  };

  const removeSegment = (id: string) => {
    if (segments.length <= 2) return;
    setSegments(segments.filter((s) => s.id !== id));
  };

  return (
    <section id="top" className="relative pb-16 md:pb-24">
      {/* Full-width cinematic banner */}
      <div className="relative h-[440px] sm:h-[470px] lg:h-[510px] w-full overflow-hidden">
        <SafeImage
          src={IMAGES.hero}
          alt="سافر بثقة مع Nazim Tour"
          className="absolute inset-0 w-full h-full object-cover object-center"
          fallbackTitle="Nazim Tour للسياحة والأسفار"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#091B2E]/92 via-[#0F2942]/68 to-[#0F2942]/45"
          aria-hidden="true"
        />
        <div className="relative z-10 max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex flex-col justify-center pb-24 sm:pb-28">
          <div className="max-w-3xl">
            <p className="text-sm font-medium text-[#D4AF37] mb-3 tracking-normal">
              {t.hero.eyebrow}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-[50px] font-bold text-white leading-[1.2] headline-balance mb-4">
              {t.hero.headline}
            </h1>
            <p className="text-base sm:text-lg text-slate-200/95 leading-relaxed max-w-2xl">
              {t.hero.subtitle}
            </p>
          </div>
        </div>
      </div>

      {/* Floating 5-Tab Search Widget */}
      <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-28 sm:-mt-32">
        <div className="bg-white rounded-2xl shadow-[0_20px_50px_-15px_rgba(15,41,66,0.18)] border border-slate-200/70">
          {/* 5 Service Tabs */}
          <div
            role="tablist"
            aria-label="خدمات Nazim Tour"
            className="flex items-center overflow-x-auto no-scrollbar border-b border-slate-200 px-3 sm:px-5 pt-2 gap-1"
          >
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              const isUmrah = tab.id === 'umrah';
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => onTabChange(tab.id)}
                  className={`relative flex items-center gap-2 px-4 sm:px-5 py-3.5 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer border-b-2 -mb-px ${
                    isActive
                      ? isUmrah
                        ? 'text-[#059669] border-[#059669]'
                        : 'text-[#0F2942] border-[#D4AF37]'
                      : 'text-slate-500 border-transparent hover:text-[#0F2942]'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 ${
                      isActive
                        ? isUmrah
                          ? 'text-[#059669]'
                          : 'text-[#D4AF37]'
                        : 'text-slate-400'
                    }`}
                  />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Active Tab Content */}
          <div className="p-5 sm:p-6">
            {/* TAB 1: FLIGHTS */}
            {activeTab === 'flights' && (
              <form onSubmit={handleFlightSubmit} className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="inline-flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
                    {(
                      [
                        { id: 'roundtrip', label: 'ذهاب وعودة' },
                        { id: 'oneway', label: 'ذهاب فقط' },
                        { id: 'multicity', label: 'وجهات متعددة' },
                      ] as { id: TripType; label: string }[]
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setTripType(opt.id)}
                        className={`px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                          tripType === opt.id
                            ? 'bg-white text-[#0F2942] shadow-sm'
                            : 'text-slate-600 hover:text-[#0F2942]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>

                  {/* Cabin class & Passenger popover */}
                  <div className="flex flex-wrap items-center gap-3">
                    <select
                      aria-label="درجة السفر"
                      value={cabin}
                      onChange={(e) => setCabin(e.target.value as CabinClass)}
                      className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs sm:text-sm font-medium text-[#0F2942] cursor-pointer"
                    >
                      <option value="economy">درجة اقتصادية</option>
                      <option value="business">درجة رجال الأعمال</option>
                    </select>

                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => setPaxOpen((prev) => !prev)}
                        className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-white px-3.5 py-2 text-xs sm:text-sm font-medium text-[#0F2942] cursor-pointer transition-colors"
                      >
                        <Users className="w-4 h-4 text-[#D4AF37]" />
                        <span className="tabular-nums">{totalPax} مسافر</span>
                      </button>

                      {paxOpen && (
                        <div className="absolute end-0 mt-2 w-72 rounded-2xl bg-white border border-slate-200 shadow-2xl p-4 z-30 space-y-3.5">
                          {(
                            [
                              { label: 'بالغون', sub: '12 سنة فأكثر', val: adults, min: 1, set: setAdults },
                              { label: 'أطفال', sub: 'من سنتين إلى 11 سنة', val: childrenCount, min: 0, set: setChildrenCount },
                              { label: 'رضع', sub: 'أقل من سنتين', val: infants, min: 0, set: setInfants },
                            ]
                          ).map((row) => (
                            <div key={row.label} className="flex items-center justify-between">
                              <div>
                                <div className="text-sm font-semibold text-[#0F2942]">{row.label}</div>
                                <div className="text-xs text-slate-500">{row.sub}</div>
                              </div>
                              <div className="flex items-center gap-2.5">
                                <button
                                  type="button"
                                  onClick={() => row.set(Math.max(row.min, row.val - 1))}
                                  className="w-8 h-8 rounded-lg border border-slate-200 flex items-center justify-center text-[#0F2942] hover:bg-slate-100 cursor-pointer"
                                  aria-label={`إنقاص ${row.label}`}
                                >
                                  <Minus className="w-3.5 h-3.5" />
                                </button>
                                <span className="w-5 text-center text-sm font-semibold tabular-nums">
                                  {row.val}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => row.set(Math.min(9, row.val + 1))}
                                  className="w-8 h-8 rounded-lg border border-slate-200 flex items-center justify-center text-[#0F2942] hover:bg-slate-100 cursor-pointer"
                                  aria-label={`زيادة ${row.label}`}
                                >
                                  <Plus className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          ))}
                          <button
                            type="button"
                            onClick={() => setPaxOpen(false)}
                            className="w-full py-2 rounded-xl bg-[#0F2942] text-white text-sm font-medium hover:bg-[#1A3B5C] cursor-pointer"
                          >
                            تأكيد العدد
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {tripType !== 'multicity' ? (
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
                    <div className="md:col-span-3">
                      <CityAutocomplete
                        label="من (مدينة المغادرة)"
                        value={fromCity}
                        placeholder="الجزائر، وهران..."
                        locale={locale}
                        onChange={setFromCity}
                      />
                    </div>
                    <div className="hidden md:flex md:col-span-1 items-center justify-center pb-1.5">
                      <button
                        type="button"
                        onClick={handleSwapCities}
                        className="w-10 h-10 rounded-full border border-slate-200 hover:border-[#D4AF37] bg-slate-50 hover:bg-[#FBF5E1] text-[#0F2942] flex items-center justify-center transition-colors cursor-pointer"
                        title="تبديل الوجهتين"
                        aria-label="تبديل مدينة المغادرة والوصول"
                      >
                        <ArrowLeftRight className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="md:col-span-3">
                      <CityAutocomplete
                        label="إلى (مدينة الوصول)"
                        value={toCity}
                        placeholder="إسطنبول، دبي، باريس..."
                        locale={locale}
                        onChange={setToCity}
                      />
                    </div>
                    <div className={tripType === 'roundtrip' ? 'md:col-span-2' : 'md:col-span-3'}>
                      <label className="block text-xs font-medium text-slate-500 mb-1.5">
                        تاريخ الذهاب
                      </label>
                      <div className="relative">
                        <Calendar className="w-4 h-4 text-[#D4AF37] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="date"
                          value={departDate}
                          onChange={(e) => setDepartDate(e.target.value)}
                          className="w-full h-12 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:border-[#0F2942] ps-9 pe-2.5 text-sm font-medium text-[#0F2942] tabular-nums outline-none"
                        />
                      </div>
                    </div>
                    {tripType === 'roundtrip' && (
                      <div className="md:col-span-2">
                        <label className="block text-xs font-medium text-slate-500 mb-1.5">
                          تاريخ العودة
                        </label>
                        <input
                          type="date"
                          value={returnDate}
                          onChange={(e) => setReturnDate(e.target.value)}
                          className="w-full h-12 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:border-[#0F2942] px-3 text-sm font-medium text-[#0F2942] tabular-nums outline-none"
                        />
                      </div>
                    )}
                    <div className={tripType === 'roundtrip' ? 'md:col-span-1' : 'md:col-span-2'}>
                      <button
                        type="submit"
                        className="w-full h-12 rounded-xl bg-[#D4AF37] hover:bg-[#B8921F] text-[#0F2942] font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap px-3"
                      >
                        <Search className="w-4 h-4" />
                        <span className={tripType === 'roundtrip' ? 'md:hidden lg:inline' : ''}>
                          بحث
                        </span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {segments.map((seg, idx) => (
                      <div
                        key={seg.id}
                        className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
                      >
                        <div className="md:col-span-4">
                          <CityAutocomplete
                            label={`الوجهة ${idx + 1} — من`}
                            value={seg.from}
                            placeholder="مدينة المغادرة"
                            locale={locale}
                            onChange={(val) =>
                              setSegments((prev) =>
                                prev.map((s) => (s.id === seg.id ? { ...s, from: val } : s))
                              )
                            }
                          />
                        </div>
                        <div className="md:col-span-4">
                          <CityAutocomplete
                            label="إلى"
                            value={seg.to}
                            placeholder="مدينة الوصول"
                            locale={locale}
                            onChange={(val) =>
                              setSegments((prev) =>
                                prev.map((s) => (s.id === seg.id ? { ...s, to: val } : s))
                              )
                            }
                          />
                        </div>
                        <div className="md:col-span-3">
                          <label className="block text-xs font-medium text-slate-500 mb-1.5">
                            التاريخ
                          </label>
                          <input
                            type="date"
                            value={seg.date}
                            onChange={(e) =>
                              setSegments((prev) =>
                                prev.map((s) =>
                                  s.id === seg.id ? { ...s, date: e.target.value } : s
                                )
                              )
                            }
                            className="w-full h-12 rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-sm font-medium text-[#0F2942] tabular-nums outline-none"
                          />
                        </div>
                        <div className="md:col-span-1 flex items-center justify-end pb-1">
                          {segments.length > 2 && (
                            <button
                              type="button"
                              onClick={() => removeSegment(seg.id)}
                              className="h-10 w-10 rounded-xl border border-slate-200 text-slate-400 hover:text-red-600 hover:border-red-200 flex items-center justify-center cursor-pointer"
                              aria-label="حذف هذه الوجهة"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      <button
                        type="button"
                        onClick={addSegment}
                        disabled={segments.length >= 4}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F2942] hover:text-[#B8921F] disabled:opacity-40 cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                        إضافة وجهة أخرى
                      </button>
                      <button
                        type="submit"
                        className="h-11 px-7 rounded-xl bg-[#D4AF37] hover:bg-[#B8921F] text-[#0F2942] font-bold text-sm inline-flex items-center gap-2 transition-colors cursor-pointer"
                      >
                        <Search className="w-4 h-4" />
                        {t.hero.searchBtn}
                      </button>
                    </div>
                  </div>
                )}

                {flightError && (
                  <p className="text-xs font-medium text-red-600" role="alert">
                    {flightError}
                  </p>
                )}
              </form>
            )}

            {/* TAB 2: HOTELS */}
            {activeTab === 'hotels' && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  onHotelSearch({
                    city: hotelCity,
                    checkIn,
                    checkOut,
                    rooms,
                    guests: hotelGuests,
                  });
                }}
                className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
              >
                <div className="md:col-span-4">
                  <CityAutocomplete
                    label="الوجهة أو المدينة"
                    value={hotelCity}
                    placeholder="إسطنبول، دبي، مكة المكرمة، تونس..."
                    locale={locale}
                    onChange={setHotelCity}
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-medium text-slate-500 mb-1.5">
                    تاريخ تسجيل الدخول
                  </label>
                  <input
                    type="date"
                    value={checkIn}
                    onChange={(e) => setCheckIn(e.target.value)}
                    className="w-full h-12 rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-sm font-medium text-[#0F2942] tabular-nums outline-none"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-medium text-slate-500 mb-1.5">
                    تاريخ المغادرة
                  </label>
                  <input
                    type="date"
                    value={checkOut}
                    onChange={(e) => setCheckOut(e.target.value)}
                    className="w-full h-12 rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-sm font-medium text-[#0F2942] tabular-nums outline-none"
                  />
                </div>
                <div className="md:col-span-2 relative">
                  <label className="block text-xs font-medium text-slate-500 mb-1.5">
                    الغرف والنزلاء
                  </label>
                  <button
                    type="button"
                    onClick={() => setHotelGuestsOpen((p) => !p)}
                    className="w-full h-12 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-white px-3 text-sm font-medium text-[#0F2942] flex items-center justify-between cursor-pointer"
                  >
                    <span className="tabular-nums truncate">
                      {rooms} غرفة · {hotelGuests} نزلاء
                    </span>
                    <Users className="w-4 h-4 text-[#D4AF37] shrink-0" />
                  </button>
                  {hotelGuestsOpen && (
                    <div className="absolute end-0 mt-2 w-64 rounded-2xl bg-white border border-slate-200 shadow-2xl p-4 z-30 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold text-[#0F2942]">عدد الغرف</span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setRooms((r) => Math.max(1, r - 1))}
                            className="w-7 h-7 rounded-lg border border-slate-200 flex items-center justify-center cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-5 text-center text-sm font-semibold tabular-nums">
                            {rooms}
                          </span>
                          <button
                            type="button"
                            onClick={() => setRooms((r) => Math.min(5, r + 1))}
                            className="w-7 h-7 rounded-lg border border-slate-200 flex items-center justify-center cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold text-[#0F2942]">عدد النزلاء</span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setHotelGuests((g) => Math.max(1, g - 1))}
                            className="w-7 h-7 rounded-lg border border-slate-200 flex items-center justify-center cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-5 text-center text-sm font-semibold tabular-nums">
                            {hotelGuests}
                          </span>
                          <button
                            type="button"
                            onClick={() => setHotelGuests((g) => Math.min(10, g + 1))}
                            className="w-7 h-7 rounded-lg border border-slate-200 flex items-center justify-center cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setHotelGuestsOpen(false)}
                        className="w-full py-2 rounded-xl bg-[#0F2942] text-white text-xs font-semibold cursor-pointer"
                      >
                        تطبيق
                      </button>
                    </div>
                  )}
                </div>
                <div className="md:col-span-2">
                  <button
                    type="submit"
                    className="w-full h-12 rounded-xl bg-[#D4AF37] hover:bg-[#B8921F] text-[#0F2942] font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <Search className="w-4 h-4" />
                    <span>{t.hero.searchBtn}</span>
                  </button>
                </div>
              </form>
            )}

            {/* TAB 3: ORGANIZED TOURS */}
            {activeTab === 'packages' && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  onPackageSearch({ destination: pkgDestination, month: pkgMonth });
                }}
                className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
              >
                <div className="md:col-span-5">
                  <label className="block text-xs font-medium text-slate-500 mb-1.5">
                    الوجهة السياحية
                  </label>
                  <select
                    value={pkgDestination}
                    onChange={(e) => setPkgDestination(e.target.value)}
                    className="w-full h-12 rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-sm font-medium text-[#0F2942] outline-none"
                  >
                    <option value="">جميع الوجهات (تركيا، دبي، ماليزيا، تونس، أوروبا)</option>
                    <option value="تركيا">تركيا — إسطنبول وجزر الأميرات</option>
                    <option value="الإمارات">الإمارات — دبي الفاخرة</option>
                    <option value="ماليزيا">ماليزيا — كوالالمبور ولنكاوي</option>
                    <option value="تونس">تونس — الحمامات وسيدي بوسعيد</option>
                    <option value="أوروبا">أوروبا — باريس وجنيف</option>
                  </select>
                </div>
                <div className="md:col-span-4">
                  <label className="block text-xs font-medium text-slate-500 mb-1.5">
                    شهر المغادرة المفضل
                  </label>
                  <select
                    value={pkgMonth}
                    onChange={(e) => setPkgMonth(e.target.value)}
                    className="w-full h-12 rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-sm font-medium text-[#0F2942] outline-none"
                  >
                    <option value="all">جميع الأشهر القادمة</option>
                    <option value="2027-01">جانفي 2027</option>
                    <option value="2027-02">فيفري 2027</option>
                    <option value="2027-03">مارس 2027</option>
                  </select>
                </div>
                <div className="md:col-span-3">
                  <button
                    type="submit"
                    className="w-full h-12 rounded-xl bg-[#D4AF37] hover:bg-[#B8921F] text-[#0F2942] font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <Search className="w-4 h-4" />
                    <span>استعرض الرحلات</span>
                  </button>
                </div>
              </form>
            )}

            {/* TAB 4: VISA */}
            {activeTab === 'visa' && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  onVisaJump(visaCountry, visaType);
                }}
                className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
              >
                <div className="md:col-span-5">
                  <label className="block text-xs font-medium text-slate-500 mb-1.5">
                    دولة الوجهة
                  </label>
                  <select
                    value={visaCountry}
                    onChange={(e) => setVisaCountry(e.target.value)}
                    className="w-full h-12 rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-sm font-medium text-[#0F2942] outline-none"
                  >
                    {VISA_DESTINATIONS.map((dest) => (
                      <option key={dest.id} value={dest.id}>
                        {dest.countryAr}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="md:col-span-4">
                  <label className="block text-xs font-medium text-slate-500 mb-1.5">
                    نوع التأشيرة
                  </label>
                  <select
                    value={visaType}
                    onChange={(e) => setVisaType(e.target.value)}
                    className="w-full h-12 rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-sm font-medium text-[#0F2942] outline-none"
                  >
                    <option value="tourist">تأشيرة سياحية</option>
                    <option value="business">تأشيرة عمل وأعمال</option>
                    <option value="medical">تأشيرة علاج</option>
                  </select>
                </div>
                <div className="md:col-span-3">
                  <button
                    type="submit"
                    className="w-full h-12 rounded-xl bg-[#0F2942] hover:bg-[#1A3B5C] text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <FileCheck2 className="w-4 h-4 text-[#D4AF37]" />
                    <span>بدء طلب التأشيرة</span>
                  </button>
                </div>
              </form>
            )}

            {/* TAB 5: UMRAH */}
            {activeTab === 'umrah' && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  onUmrahJump(umrahTier);
                }}
                className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
              >
                <div className="md:col-span-5">
                  <label className="block text-xs font-medium text-slate-500 mb-1.5">
                    فئة برنامج العمرة
                  </label>
                  <select
                    value={umrahTier}
                    onChange={(e) => setUmrahTier(e.target.value)}
                    className="w-full h-12 rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-sm font-medium text-[#0F2942] outline-none"
                  >
                    <option value="all">جميع الفئات (اقتصادية، مريحة، VIP 5 نجوم)</option>
                    <option value="economy">العمرة الاقتصادية</option>
                    <option value="comfort">العمرة المريحة</option>
                    <option value="vip">عمرة VIP 5 نجوم قرب الحرم</option>
                  </select>
                </div>
                <div className="md:col-span-4">
                  <label className="block text-xs font-medium text-slate-500 mb-1.5">
                    مطار الانطلاق
                  </label>
                  <select
                    defaultValue="ALG"
                    className="w-full h-12 rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-sm font-medium text-[#0F2942] outline-none"
                  >
                    <option value="ALG">مطار الجزائر — هواري بومدين</option>
                    <option value="ORN">مطار وهران — أحمد بن بلة</option>
                    <option value="CZL">مطار قسنطينة — محمد بوضياف</option>
                  </select>
                </div>
                <div className="md:col-span-3">
                  <button
                    type="submit"
                    className="w-full h-12 rounded-xl bg-[#059669] hover:bg-[#047857] text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <MoonStar className="w-4 h-4" />
                    <span>تصفح باقات العمرة</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
