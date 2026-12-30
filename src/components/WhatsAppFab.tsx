import { MessageCircle } from 'lucide-react';
import { TRANSLATIONS } from '../data/i18n';
import { Locale } from '../types';

interface WhatsAppFabProps {
  locale: Locale;
  onClick: () => void;
}

export function WhatsAppFab({ locale, onClick }: WhatsAppFabProps) {
  const t = TRANSLATIONS[locale];

  return (
    <button
      type="button"
      onClick={onClick}
      className="fixed bottom-6 end-6 z-40 group inline-flex items-center gap-2.5 h-13 px-4 sm:px-5 rounded-full bg-[#059669] hover:bg-[#047857] text-white shadow-xl transition-transform duration-200 hover:-translate-y-0.5 cursor-pointer"
      aria-label={t.whatsappTooltip}
    >
      <MessageCircle className="w-5 h-5 shrink-0" />
      <span className="text-sm font-bold whitespace-nowrap hidden sm:inline">
        {t.whatsappTooltip}
      </span>
    </button>
  );
}
