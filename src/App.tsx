import { useEffect, useState, useCallback } from 'react';
import {
  BookingRecord,
  Currency,
  FlightSearchParams,
  Locale,
  SearchTab,
  ToastMessage,
  VisaApplicationRecord,
} from './types';
import { INITIAL_BOOKINGS, INITIAL_VISA_APPLICATIONS } from './data/mockData';
import { TRANSLATIONS } from './data/i18n';
import { Navbar } from './components/Navbar';
import { HeroSearch } from './components/HeroSearch';
import { OffersCarousel } from './components/OffersCarousel';
import { FlightsSection } from './components/FlightsSection';
import { HotelsSection } from './components/HotelsSection';
import { PackagesSection } from './components/PackagesSection';
import { VisaSection } from './components/VisaSection';
import { UmrahSection } from './components/UmrahSection';
import { TrustAndReviews } from './components/TrustAndReviews';
import { MyBookingsModal } from './components/MyBookingsModal';
import { Footer } from './components/Footer';
import { WhatsAppFab } from './components/WhatsAppFab';
import { ToastContainer } from './components/ToastContainer';

const STORAGE_BOOKINGS_KEY = 'nazim_tour_bookings_v1';
const STORAGE_VISAS_KEY = 'nazim_tour_visas_v1';

export default function App() {
  const [locale, setLocale] = useState<Locale>('ar');
  const [currency, setCurrency] = useState<Currency>('DZD');
  const [activeTab, setActiveTab] = useState<SearchTab>('flights');
  const [bookingsOpen, setBookingsOpen] = useState(false);

  // Interactive search state
  const [flightSearch, setFlightSearch] = useState<FlightSearchParams | null>(null);
  const [flightsLoading, setFlightsLoading] = useState(false);
  const [hotelQuery, setHotelQuery] = useState<{
    city: string;
    checkIn: string;
    checkOut: string;
    rooms: number;
    guests: number;
  } | null>(null);
  const [packageFilter, setPackageFilter] = useState<{
    destination: string;
    month: string;
  } | null>(null);
  const [visaPreselect, setVisaPreselect] = useState<{
    countryId?: string;
    visaType?: string;
  }>({});
  const [umrahHighlight, setUmrahHighlight] = useState('all');

  // Persisted bookings & visa applications
  const [bookings, setBookings] = useState<BookingRecord[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_BOOKINGS_KEY);
      return saved ? JSON.parse(saved) : INITIAL_BOOKINGS;
    } catch {
      return INITIAL_BOOKINGS;
    }
  });

  const [visaApplications, setVisaApplications] = useState<VisaApplicationRecord[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_VISAS_KEY);
      return saved ? JSON.parse(saved) : INITIAL_VISA_APPLICATIONS;
    } catch {
      return INITIAL_VISA_APPLICATIONS;
    }
  });

  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Synchronize HTML direction & language attribute with selected locale
  useEffect(() => {
    const dir = TRANSLATIONS[locale].dir;
    document.documentElement.lang = locale;
    document.documentElement.dir = dir;
  }, [locale]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_BOOKINGS_KEY, JSON.stringify(bookings));
    } catch {
      // Ignore storage quota errors
    }
  }, [bookings]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_VISAS_KEY, JSON.stringify(visaApplications));
    } catch {
      // Ignore storage quota errors
    }
  }, [visaApplications]);

  const addToast = useCallback((type: ToastMessage['type'], message: string) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4500);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleNavigateTab = (tab: SearchTab) => {
    setActiveTab(tab);
    scrollToSection(tab);
  };

  const handleFlightSearch = (params: FlightSearchParams) => {
    setFlightSearch(params);
    setFlightsLoading(true);
    scrollToSection('flights');
    setTimeout(() => {
      setFlightsLoading(false);
    }, 420);
  };

  const handleHotelSearch = (query: {
    city: string;
    checkIn: string;
    checkOut: string;
    rooms: number;
    guests: number;
  }) => {
    setHotelQuery(query);
    scrollToSection('hotels');
  };

  const handlePackageSearch = (query: { destination: string; month: string }) => {
    setPackageFilter(query);
    scrollToSection('packages');
  };

  const handleVisaJump = (countryId: string, visaType: string) => {
    setVisaPreselect({ countryId, visaType });
    scrollToSection('visa');
  };

  const handleUmrahJump = (tier: string) => {
    setUmrahHighlight(tier);
    scrollToSection('umrah');
  };

  const handleSelectOffer = (tab: SearchTab, city?: string) => {
    setActiveTab(tab);
    if (tab === 'packages' && city) {
      setPackageFilter({ destination: city, month: 'all' });
    }
    scrollToSection(tab);
  };

  const handleCreateBooking = (booking: BookingRecord) => {
    setBookings((prev) => [booking, ...prev]);
  };

  const handleCancelBooking = (id: string) => {
    setBookings((prev) =>
      prev.map((bk) => (bk.id === id ? { ...bk, status: 'cancelled' } : bk))
    );
    addToast('info', 'تم تحديث حالة الحجز إلى ملغى.');
  };

  const handleVisaSubmit = (record: VisaApplicationRecord) => {
    setVisaApplications((prev) => [record, ...prev]);
  };

  const handleWhatsApp = () => {
    addToast('info', 'رقم واتساب الحجز السريع لدى Nazim Tour: 0550 12 34 56 (متاح 24/7)');
  };

  const activeBookingsCount = bookings.filter((b) => b.status !== 'cancelled').length;

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F2942]">
      <Navbar
        locale={locale}
        currency={currency}
        bookingsCount={activeBookingsCount}
        onLocaleChange={setLocale}
        onCurrencyChange={setCurrency}
        onNavigateTab={handleNavigateTab}
        onOpenBookings={() => setBookingsOpen(true)}
      />

      <main className="flex-1">
        <HeroSearch
          locale={locale}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          onFlightSearch={handleFlightSearch}
          onHotelSearch={handleHotelSearch}
          onPackageSearch={handlePackageSearch}
          onVisaJump={handleVisaJump}
          onUmrahJump={handleUmrahJump}
        />

        <OffersCarousel
          locale={locale}
          currency={currency}
          onSelectOffer={handleSelectOffer}
        />

        <FlightsSection
          locale={locale}
          currency={currency}
          searchParams={flightSearch}
          loading={flightsLoading}
          onCreateBooking={handleCreateBooking}
          onToast={addToast}
        />

        <HotelsSection
          locale={locale}
          currency={currency}
          hotelQuery={hotelQuery}
          onCreateBooking={handleCreateBooking}
          onToast={addToast}
        />

        <PackagesSection
          locale={locale}
          currency={currency}
          filter={packageFilter}
          onCreateBooking={handleCreateBooking}
          onToast={addToast}
        />

        <VisaSection
          locale={locale}
          currency={currency}
          initialCountryId={visaPreselect.countryId}
          initialVisaType={visaPreselect.visaType}
          applications={visaApplications}
          onSubmitApplication={handleVisaSubmit}
          onToast={addToast}
        />

        <UmrahSection
          locale={locale}
          currency={currency}
          highlightTier={umrahHighlight}
          onCreateBooking={handleCreateBooking}
          onToast={addToast}
        />

        <TrustAndReviews locale={locale} />
      </main>

      <Footer locale={locale} onNavigateTab={handleNavigateTab} onToast={addToast} />

      <WhatsAppFab locale={locale} onClick={handleWhatsApp} />

      <MyBookingsModal
        open={bookingsOpen}
        locale={locale}
        currency={currency}
        bookings={bookings}
        visaApplications={visaApplications}
        onClose={() => setBookingsOpen(false)}
        onCancelBooking={handleCancelBooking}
        onToast={addToast}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
