import { Award, Clock, Headphones, ShieldCheck, Star } from 'lucide-react';
import { TESTIMONIALS } from '../data/mockData';
import { TRANSLATIONS } from '../data/i18n';
import { Locale } from '../types';

interface TrustAndReviewsProps {
  locale: Locale;
}

const TRUST_PILLARS = [
  {
    icon: Headphones,
    titleAr: 'دعم فني 24/7',
    descAr: 'فريق متابعة عربي متاح طوال أيام الأسبوع عبر الهاتف وواتساب قبل وأثناء وبعد رحلتك.',
    num: '01',
  },
  {
    icon: ShieldCheck,
    titleAr: 'أفضل ضمان للسعر',
    descAr: 'أسعار شفافة وشاملة للضرائب المعلنة بدون أي عمولات مفاجئة عند الدفع أو التثبيت.',
    num: '02',
  },
  {
    icon: Clock,
    titleAr: 'سرعة معالجة التأشيرات',
    descAr: 'تدقيق مسبق للوثائق يقلّص أوقات الانتظار مع تتبع فوري لحالة ملفك عبر رقم المرجع.',
    num: '03',
  },
  {
    icon: Award,
    titleAr: 'وكالة سياحة وأسفار معتمدة',
    descAr: 'اعتماد رسمي وخبرة ميدانية رافقت آلاف المسافرين والمعتمرين من مختلف ولايات الوطن.',
    num: '04',
  },
];

export function TrustAndReviews({ locale }: TrustAndReviewsProps) {
  const t = TRANSLATIONS[locale];

  return (
    <div className="bg-[#F8FAFC]">
      {/* Why Choose Nazim Tour */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0F2942]">
            {t.sections.whyTitle}
          </h2>
          <p className="text-sm sm:text-base text-slate-600 mt-1.5">
            {t.sections.whySubtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-y border-slate-200 divide-y sm:divide-y-0 sm:grid-flow-row">
          {TRUST_PILLARS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={item.num}
                className={`py-8 px-5 ${
                  idx !== 0 ? 'lg:border-s border-slate-200' : ''
                } ${idx % 2 === 1 ? 'sm:border-s sm:border-slate-200 lg:border-s' : ''}`}
              >
                <div className="flex items-center justify-between mb-4">
                  <Icon className="w-6 h-6 text-[#D4AF37]" strokeWidth={1.7} />
                  <span className="font-display text-sm font-bold text-slate-400 tabular-nums">
                    {item.num}
                  </span>
                </div>
                <h3 className="font-display text-lg font-bold text-[#0F2942] mb-2">
                  {item.titleAr}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">{item.descAr}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0F2942]">
            {t.sections.reviewsTitle}
          </h2>
          <p className="text-sm sm:text-base text-slate-600 mt-1.5">
            {t.sections.reviewsSubtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {TESTIMONIALS.map((review) => (
            <figure
              key={review.id}
              className="rounded-2xl bg-white border border-slate-200/80 p-6 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-0.5 text-[#D4AF37]" aria-label={`${review.rating} نجوم`}>
                    {Array.from({ length: review.rating }).map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-current" />
                    ))}
                  </div>
                  <span className="text-xs text-slate-400">{review.dateAr}</span>
                </div>
                <blockquote className="text-sm sm:text-base text-[#0F2942]/90 leading-relaxed">
                  «{review.quoteAr}»
                </blockquote>
              </div>
              <figcaption className="pt-4 border-t border-slate-100 flex items-center justify-between gap-2 text-xs sm:text-sm">
                <div>
                  <span className="font-bold text-[#0F2942]">{review.nameAr}</span>
                  <span className="text-slate-400 mx-1.5">·</span>
                  <span className="text-slate-500">{review.cityAr}</span>
                </div>
                <span className="text-xs text-[#059669] font-medium">{review.serviceAr}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>
    </div>
  );
}
