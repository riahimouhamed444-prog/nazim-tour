import { useState } from 'react';
import { CreditCard, Mail, MapPin, Phone, Send } from 'lucide-react';
import { TRANSLATIONS } from '../data/i18n';
import { Locale, SearchTab } from '../types';
import { validateEmail } from '../utils/format';
import { BrandLogo } from './BrandLogo';

interface FooterProps {
  locale: Locale;
  onNavigateTab: (tab: SearchTab) => void;
  onToast: (type: 'success' | 'error' | 'info', msg: string) => void;
}

export function Footer({ locale, onNavigateTab, onToast }: FooterProps) {
  const t = TRANSLATIONS[locale];
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateEmail(email)) {
      onToast('error', 'يرجى إدخال بريد إلكتروني صحيح للاشتراك في النشرة البريدية.');
      return;
    }
    setSubscribed(true);
    setEmail('');
    onToast('success', 'تم اشتراكك بنجاح لتصلك أحدث عروض السفر والعمرة من Nazim Tour.');
  };

  return (
    <footer className="bg-[#091B2E] text-white border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-white/10">
          {/* Brand & contact */}
          <div className="space-y-4">
            <BrandLogo inverted label={t.brand} />
            <p className="text-sm text-slate-300 leading-relaxed">
              وكالة سياحة وأسفار معتمدة في الجزائر، متخصصة في تذاكر الطيران الدولية، الفنادق الفاخرة، الرحلات المنظمة، طلبات التأشيرة، وبرامج العمرة المتكاملة.
            </p>
            <div className="space-y-2 text-xs text-slate-300">
              <p className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#D4AF37] shrink-0" />
                <span>شارع ديدوش مراد، الجزائر العاصمة، الجزائر</span>
              </p>
              <p className="flex items-center gap-2 tabular-nums">
                <Phone className="w-4 h-4 text-[#D4AF37] shrink-0" />
                <span dir="ltr">+213 23 45 67 89</span>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#D4AF37] shrink-0" />
                <span>contact@nazimtour.dz</span>
              </p>
            </div>
          </div>

          {/* Services links */}
          <div>
            <h3 className="font-display text-base font-bold text-[#D4AF37] mb-4">
              خدماتنا الرئيسية
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-300">
              {(
                [
                  { id: 'flights', label: t.nav.flights },
                  { id: 'hotels', label: t.nav.hotels },
                  { id: 'packages', label: t.nav.packages },
                  { id: 'visa', label: t.nav.visa },
                  { id: 'umrah', label: t.nav.umrah },
                ] as { id: SearchTab; label: string }[]
              ).map((item) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigateTab(item.id);
                    }}
                    className="hover:text-white transition-colors"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Working hours & social */}
          <div>
            <h3 className="font-display text-base font-bold text-[#D4AF37] mb-4">
              أوقات العمل والتواصل
            </h3>
            <ul className="space-y-2 text-sm text-slate-300 mb-5">
              <li>السبت إلى الخميس: 08:30 – 19:00</li>
              <li>خدمة الطوارئ وواتساب: 24/7</li>
              <li>ترخيص الوكالة: وزارة السياحة والصناعة التقليدية</li>
            </ul>
            <div className="flex items-center gap-3 text-xs text-slate-300">
              <a
                href="#top"
                onClick={(e) => {
                  e.preventDefault();
                  onToast('info', 'تابعنا على فيسبوك: @NazimTourDZ');
                }}
                className="hover:text-[#D4AF37] transition-colors"
              >
                فيسبوك
              </a>
              <span aria-hidden="true">·</span>
              <a
                href="#top"
                onClick={(e) => {
                  e.preventDefault();
                  onToast('info', 'تابعنا على إنستغرام: @nazimtour.dz');
                }}
                className="hover:text-[#D4AF37] transition-colors"
              >
                إنستغرام
              </a>
              <span aria-hidden="true">·</span>
              <a
                href="#top"
                onClick={(e) => {
                  e.preventDefault();
                  onToast('info', 'قناتنا على يوتيوب: Nazim Tour');
                }}
                className="hover:text-[#D4AF37] transition-colors"
              >
                يوتيوب
              </a>
            </div>
          </div>

          {/* Newsletter */}
          <div>
            <h3 className="font-display text-base font-bold text-[#D4AF37] mb-4">
              النشرة البريدية للعروض
            </h3>
            <p className="text-sm text-slate-300 mb-4 leading-relaxed">
              اشترك لتصلك تخفيضات تذاكر الطيران ومواعيد رحلات العمرة الموسمية أولًا بأول.
            </p>
            {subscribed ? (
              <p className="text-sm text-[#34D399] font-medium">
                شكرًا لاشتراكك! سنوافيك بأحدث العروض قريبًا.
              </p>
            ) : (
              <form onSubmit={handleSubscribe} className="flex gap-2">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="بريدك الإلكتروني"
                  className="flex-1 min-w-0 h-11 rounded-xl bg-white/10 border border-white/15 px-3.5 text-sm text-white placeholder:text-slate-400 outline-none focus:border-[#D4AF37]"
                />
                <button
                  type="submit"
                  className="h-11 px-4 rounded-xl bg-[#D4AF37] hover:bg-[#B8921F] text-[#091B2E] font-bold flex items-center justify-center cursor-pointer transition-colors"
                  aria-label="اشتراك"
                >
                  <Send className="w-4 h-4 ltr:rotate-180" />
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Bottom bar: Payment methods & Copyright */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>{t.footerCopyright}</p>
          <div className="flex flex-wrap items-center justify-center gap-3 text-slate-300">
            <CreditCard className="w-4 h-4 text-[#D4AF37]" />
            <span>البطاقة الذهبية</span>
            <span aria-hidden="true">/</span>
            <span>CIB</span>
            <span aria-hidden="true">/</span>
            <span>Visa</span>
            <span aria-hidden="true">/</span>
            <span>الدفع في الوكالة</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
