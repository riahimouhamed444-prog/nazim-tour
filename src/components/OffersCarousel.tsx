import { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { SEASONAL_OFFERS } from '../data/mockData';
import { TRANSLATIONS } from '../data/i18n';
import { Currency, Locale, SearchTab } from '../types';
import { formatPrice } from '../utils/format';
import { SafeImage } from './SafeImage';

interface OffersCarouselProps {
  locale: Locale;
  currency: Currency;
  onSelectOffer: (tab: SearchTab, city?: string) => void;
}

export function OffersCarousel({ locale, currency, onSelectOffer }: OffersCarouselProps) {
  const t = TRANSLATIONS[locale];
  const scrollRef = useRef<HTMLDivElement>(null);

  const scrollTrack = (direction: 'next' | 'prev') => {
    const el = scrollRef.current;
    if (!el) return;
    const isRtl = locale === 'ar';
    const delta = direction === 'next' ? 360 : -360;
    el.scrollBy({ left: isRtl ? -delta : delta, behavior: 'smooth' });
  };

  return (
    <section className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="flex items-end justify-between gap-4 mb-6">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0F2942]">
            {t.sections.offersTitle}
          </h2>
          <p className="text-sm sm:text-base text-slate-600 mt-1">
            {t.sections.offersSubtitle}
          </p>
        </div>
        <div className="hidden sm:flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => scrollTrack('prev')}
            className="w-10 h-10 rounded-full border border-slate-200 bg-white hover:border-[#0F2942] text-[#0F2942] flex items-center justify-center transition-colors cursor-pointer"
            aria-label="العرض السابق"
          >
            <ChevronRight className="w-5 h-5 ltr:rotate-180" />
          </button>
          <button
            type="button"
            onClick={() => scrollTrack('next')}
            className="w-10 h-10 rounded-full border border-slate-200 bg-white hover:border-[#0F2942] text-[#0F2942] flex items-center justify-center transition-colors cursor-pointer"
            aria-label="العرض التالي"
          >
            <ChevronLeft className="w-5 h-5 ltr:rotate-180" />
          </button>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="flex gap-5 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-2"
      >
        {SEASONAL_OFFERS.map((offer) => (
          <article
            key={offer.id}
            onClick={() => onSelectOffer(offer.targetTab, offer.targetCity)}
            className="group relative min-w-[290px] sm:min-w-[340px] lg:min-w-[370px] h-72 rounded-2xl overflow-hidden shrink-0 snap-start cursor-pointer"
          >
            <SafeImage
              src={offer.image}
              alt={offer.titleAr}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              fallbackTitle={offer.titleAr}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#091B2E]/92 via-[#091B2E]/35 to-transparent" />
            <div className="absolute top-4 start-4 bg-[#D4AF37] text-[#0F2942] text-xs font-bold px-3 py-1.5 rounded-lg">
              {offer.discountLabelAr}
            </div>
            <div className="absolute bottom-5 start-5 end-5 text-white">
              <p className="text-xs text-[#D4AF37] font-medium mb-1">{offer.validUntilAr}</p>
              <h3 className="font-display text-xl font-bold mb-1">{offer.titleAr}</h3>
              <p className="text-xs text-slate-200 mb-3 line-clamp-1">{offer.subtitleAr}</p>
              <div className="flex items-center justify-between pt-2.5 border-t border-white/20">
                <span className="text-xs text-slate-300">ابتداءً من</span>
                <span className="font-display text-lg font-bold text-[#D4AF37] tabular-nums">
                  {formatPrice(offer.priceFromDzd, currency, locale)}
                </span>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
