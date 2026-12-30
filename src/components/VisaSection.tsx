import { useState, useEffect } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FileCheck2,
  Search,
  UploadCloud,
} from 'lucide-react';
import { VISA_DESTINATIONS } from '../data/mockData';
import { TRANSLATIONS } from '../data/i18n';
import { Currency, Locale, VisaApplicationRecord } from '../types';
import {
  formatDateAr,
  formatPrice,
  generateReferenceCode,
  validateEmail,
  validatePhone,
} from '../utils/format';

interface VisaSectionProps {
  locale: Locale;
  currency: Currency;
  initialCountryId?: string;
  initialVisaType?: string;
  applications: VisaApplicationRecord[];
  onSubmitApplication: (record: VisaApplicationRecord) => void;
  onToast: (type: 'success' | 'error' | 'info', msg: string) => void;
}

const VISA_STEPS_LABELS = [
  'تم استلام الطلب',
  'مراجعة الوثائق',
  'الإيداع في القنصلية',
  'تمت الموافقة والإصدار',
];

export function VisaSection({
  locale,
  currency,
  initialCountryId,
  initialVisaType,
  applications,
  onSubmitApplication,
  onToast,
}: VisaSectionProps) {
  const t = TRANSLATIONS[locale];
  const [step, setStep] = useState(1);
  const [countryId, setCountryId] = useState(initialCountryId || VISA_DESTINATIONS[0].id);
  const [visaTypeId, setVisaTypeId] = useState(initialVisaType || 'tourist');
  const [travelDate, setTravelDate] = useState('2027-02-15');
  const [returnDate, setReturnDate] = useState('2027-02-24');
  const [applicantName, setApplicantName] = useState('');
  const [passportNumber, setPassportNumber] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [uploadedFiles, setUploadedFiles] = useState<Record<string, string>>({});
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  // Tracker state
  const [trackCode, setTrackCode] = useState('NZM-2026-1042');
  const [trackedResult, setTrackedResult] = useState<VisaApplicationRecord | null>(
    applications[0] || null
  );
  const [trackNotFound, setTrackNotFound] = useState(false);

  useEffect(() => {
    if (initialCountryId) setCountryId(initialCountryId);
    if (initialVisaType) setVisaTypeId(initialVisaType);
  }, [initialCountryId, initialVisaType]);

  const currentCountry =
    VISA_DESTINATIONS.find((d) => d.id === countryId) || VISA_DESTINATIONS[0];
  const currentType =
    currentCountry.typesAr.find((v) => v.id === visaTypeId) || currentCountry.typesAr[0];
  const requiredDocs =
    currentCountry.documentsByType[currentType.id] || currentCountry.documentsByType.tourist;
  const computedFee = Math.round(currentCountry.feeDzd * currentType.feeMultiplier);

  const handleSimulatedUpload = (slotKey: string, fileName?: string) => {
    const label = fileName || `${slotKey}.pdf`;
    setUploadedFiles((prev) => ({ ...prev, [slotKey]: label }));
    onToast('info', `تم إرفاق الملف: ${label}`);
  };

  const handleFinalSubmit = () => {
    if (
      applicantName.trim().length < 3 ||
      passportNumber.trim().length < 6 ||
      !validatePhone(phone) ||
      !validateEmail(email)
    ) {
      setStep(2);
      onToast('error', 'يرجى استكمال البيانات الشخصية بشكل صحيح قبل إرسال الطلب.');
      return;
    }

    const docs = Object.values(uploadedFiles);
    if (docs.length < 3) {
      onToast('error', 'يرجى إرفاق الوثائق الأساسية الثلاث (جواز السفر، الصورة، كشف الحساب).');
      return;
    }

    const ref = generateReferenceCode('NZM');
    const newRecord: VisaApplicationRecord = {
      referenceCode: ref,
      applicantName: applicantName.trim(),
      passportNumber: passportNumber.trim(),
      phone: phone.trim(),
      email: email.trim(),
      countryAr: currentCountry.countryAr,
      visaTypeAr: currentType.labelAr,
      travelDate,
      returnDate,
      submittedAt: new Date().toISOString().slice(0, 10),
      status: 'received',
      statusStepIndex: 0,
      documents: docs,
      notesAr: 'تم استلام ملفك الإلكتروني بنجاح وسيتواصل معك مستشار التأشيرات خلال 24 ساعة.',
      feeDzd: computedFee,
    };

    onSubmitApplication(newRecord);
    setSubmittedRef(ref);
    setTrackCode(ref);
    setTrackedResult(newRecord);
    setTrackNotFound(false);
    onToast('success', `تم إرسال طلب التأشيرة بنجاح! رقم المتابعة: ${ref}`);
  };

  const handleTrackLookup = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = trackCode.trim().toUpperCase();
    const found = applications.find((a) => a.referenceCode.toUpperCase() === cleaned);
    if (found) {
      setTrackedResult(found);
      setTrackNotFound(false);
    } else {
      setTrackedResult(null);
      setTrackNotFound(true);
    }
  };

  const uploadSlots = [
    { key: 'passport', label: 'صورة جواز السفر (الصفحة الأولى واضحة)' },
    { key: 'photo', label: 'صورة شمسية حديثة بخلفية بيضاء' },
    { key: 'bank', label: 'كشف حساب بنكي لآخر 3 أشهر' },
  ];

  return (
    <section id="visa" className="py-16 bg-white border-y border-slate-200/70 scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-10">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0F2942]">
            {t.sections.visaTitle}
          </h2>
          <p className="text-sm sm:text-base text-slate-600 mt-1.5">
            {t.sections.visaSubtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Interactive Step-by-Step Visa Wizard */}
          <div className="lg:col-span-7 rounded-2xl bg-[#F8FAFC] border border-slate-200/80 p-6">
            {/* Step indicator */}
            <div className="flex items-center justify-between gap-2 pb-5 mb-6 border-b border-slate-200">
              {[
                { num: 1, title: 'الوجهة والنوع' },
                { num: 2, title: 'بيانات المسافر' },
                { num: 3, title: 'إرفاق الوثائق' },
              ].map((item) => (
                <button
                  key={item.num}
                  type="button"
                  onClick={() => {
                    if (submittedRef) setSubmittedRef(null);
                    setStep(item.num);
                  }}
                  className="flex items-center gap-2 text-xs sm:text-sm font-semibold cursor-pointer"
                >
                  <span
                    className={`w-7 h-7 rounded-full flex items-center justify-center tabular-nums transition-colors ${
                      step === item.num
                        ? 'bg-[#0F2942] text-[#D4AF37]'
                        : step > item.num
                        ? 'bg-[#059669] text-white'
                        : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {step > item.num ? <CheckCircle2 className="w-4 h-4" /> : item.num}
                  </span>
                  <span className={step === item.num ? 'text-[#0F2942]' : 'text-slate-500'}>
                    {item.title}
                  </span>
                </button>
              ))}
            </div>

            {submittedRef ? (
              <div className="py-8 text-center space-y-4">
                <CheckCircle2 className="w-12 h-12 text-[#059669] mx-auto" />
                <h3 className="font-display text-2xl font-bold text-[#0F2942]">
                  تم تسجيل طلب التأشيرة بنجاح
                </h3>
                <p className="text-sm text-slate-600">
                  احتفظ برقم المرجع التالي لمتابعة حالة ملفك في أي وقت:
                </p>
                <div className="inline-block px-6 py-3 rounded-xl bg-[#0F2942] text-[#D4AF37] font-display text-2xl font-bold tabular-nums">
                  {submittedRef}
                </div>
                <div className="pt-3">
                  <button
                    type="button"
                    onClick={() => {
                      setSubmittedRef(null);
                      setStep(1);
                      setUploadedFiles({});
                      setApplicantName('');
                      setPassportNumber('');
                      setPhone('');
                      setEmail('');
                    }}
                    className="px-5 py-2.5 rounded-xl border border-[#0F2942] text-[#0F2942] text-sm font-semibold hover:bg-[#0F2942] hover:text-white transition-colors cursor-pointer"
                  >
                    تقديم طلب تأشيرة جديد
                  </button>
                </div>
              </div>
            ) : (
              <>
                {step === 1 && (
                  <div className="space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-[#0F2942] mb-1.5">
                          دولة الوجهة
                        </label>
                        <select
                          value={countryId}
                          onChange={(e) => setCountryId(e.target.value)}
                          className="w-full h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-[#0F2942]"
                        >
                          {VISA_DESTINATIONS.map((d) => (
                            <option key={d.id} value={d.id}>
                              {d.countryAr}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-[#0F2942] mb-1.5">
                          نوع التأشيرة
                        </label>
                        <select
                          value={visaTypeId}
                          onChange={(e) => setVisaTypeId(e.target.value)}
                          className="w-full h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-[#0F2942]"
                        >
                          {currentCountry.typesAr.map((v) => (
                            <option key={v.id} value={v.id}>
                              {v.labelAr}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="p-4 rounded-xl bg-white border border-slate-200">
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-100">
                        <span className="text-sm font-bold text-[#0F2942]">
                          قائمة الوثائق المطلوبة ({currentType.labelAr})
                        </span>
                        <span className="text-xs text-slate-500">
                          المدة المتوقعة: {currentCountry.processingDaysAr}
                        </span>
                      </div>
                      <ul className="space-y-2">
                        {requiredDocs.map((doc) => (
                          <li key={doc} className="text-sm text-slate-600 flex items-start gap-2">
                            <FileCheck2 className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" />
                            <span>{doc}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <div>
                        <span className="block text-xs text-slate-500">رسوم تجهيز الملف</span>
                        <span className="font-display text-xl font-bold text-[#0F2942] tabular-nums">
                          {formatPrice(computedFee, currency, locale)}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setStep(2)}
                        className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#0F2942] hover:bg-[#1A3B5C] text-white text-sm font-semibold cursor-pointer"
                      >
                        <span>متابعة البيانات</span>
                        <ChevronLeft className="w-4 h-4 ltr:rotate-180" />
                      </button>
                    </div>
                  </div>
                )}

                {step === 2 && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-[#0F2942] mb-1.5">
                          الاسم الكامل
                        </label>
                        <input
                          type="text"
                          value={applicantName}
                          onChange={(e) => setApplicantName(e.target.value)}
                          placeholder="مثال: رياض بن مسعود"
                          className="w-full h-11 rounded-xl border border-slate-200 bg-white px-3.5 text-sm outline-none focus:border-[#0F2942]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#0F2942] mb-1.5">
                          رقم جواز السفر
                        </label>
                        <input
                          type="text"
                          value={passportNumber}
                          onChange={(e) => setPassportNumber(e.target.value)}
                          placeholder="308419205"
                          className="w-full h-11 rounded-xl border border-slate-200 bg-white px-3.5 text-sm tabular-nums outline-none focus:border-[#0F2942]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#0F2942] mb-1.5">
                          رقم الهاتف
                        </label>
                        <input
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="0550 00 00 00"
                          className="w-full h-11 rounded-xl border border-slate-200 bg-white px-3.5 text-sm tabular-nums outline-none focus:border-[#0F2942]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#0F2942] mb-1.5">
                          البريد الإلكتروني
                        </label>
                        <input
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="name@example.com"
                          className="w-full h-11 rounded-xl border border-slate-200 bg-white px-3.5 text-sm outline-none focus:border-[#0F2942]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#0F2942] mb-1.5">
                          تاريخ السفر المتوقع
                        </label>
                        <input
                          type="date"
                          value={travelDate}
                          onChange={(e) => setTravelDate(e.target.value)}
                          className="w-full h-11 rounded-xl border border-slate-200 bg-white px-3.5 text-sm tabular-nums outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#0F2942] mb-1.5">
                          تاريخ العودة المتوقع
                        </label>
                        <input
                          type="date"
                          value={returnDate}
                          onChange={(e) => setReturnDate(e.target.value)}
                          className="w-full h-11 rounded-xl border border-slate-200 bg-white px-3.5 text-sm tabular-nums outline-none"
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-3">
                      <button
                        type="button"
                        onClick={() => setStep(1)}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-300 text-sm font-medium text-[#0F2942] cursor-pointer"
                      >
                        <ChevronRight className="w-4 h-4 ltr:rotate-180" />
                        <span>رجوع</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setStep(3)}
                        className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#0F2942] hover:bg-[#1A3B5C] text-white text-sm font-semibold cursor-pointer"
                      >
                        <span>متابعة إرفاق الوثائق</span>
                        <ChevronLeft className="w-4 h-4 ltr:rotate-180" />
                      </button>
                    </div>
                  </div>
                )}

                {step === 3 && (
                  <div className="space-y-4">
                    <p className="text-xs text-slate-600">
                      يرجى إرفاق الوثائق التالية (محاكاة رفع آمنة داخل المنصة بصيغة PDF أو JPG):
                    </p>
                    <div className="space-y-3">
                      {uploadSlots.map((slot) => {
                        const attached = uploadedFiles[slot.key];
                        return (
                          <div
                            key={slot.key}
                            className={`p-4 rounded-xl border border-dashed flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors ${
                              attached
                                ? 'border-[#059669] bg-emerald-50/40'
                                : 'border-slate-300 bg-white'
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              {attached ? (
                                <CheckCircle2 className="w-5 h-5 text-[#059669] shrink-0" />
                              ) : (
                                <UploadCloud className="w-5 h-5 text-slate-400 shrink-0" />
                              )}
                              <div>
                                <div className="text-sm font-semibold text-[#0F2942]">
                                  {slot.label}
                                </div>
                                <div className="text-xs text-slate-500">
                                  {attached ? `تم الإرفاق: ${attached}` : 'PDF أو JPG — بحد أقصى 5 ميجابايت'}
                                </div>
                              </div>
                            </div>
                            <label className="inline-flex items-center justify-center px-4 py-2 rounded-lg bg-[#0F2942]/5 hover:bg-[#0F2942]/10 text-[#0F2942] text-xs font-semibold cursor-pointer whitespace-nowrap">
                              <span>{attached ? 'تغيير الملف' : 'اختيار ملف'}</span>
                              <input
                                type="file"
                                accept=".pdf,.jpg,.jpeg,.png"
                                className="hidden"
                                onChange={(e) => {
                                  const f = e.target.files?.[0];
                                  handleSimulatedUpload(slot.key, f?.name);
                                }}
                              />
                            </label>
                          </div>
                        );
                      })}
                    </div>

                    <div className="flex items-center justify-between pt-4">
                      <button
                        type="button"
                        onClick={() => setStep(2)}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-300 text-sm font-medium text-[#0F2942] cursor-pointer"
                      >
                        <ChevronRight className="w-4 h-4 ltr:rotate-180" />
                        <span>رجوع</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleFinalSubmit}
                        className="px-7 py-3 rounded-xl bg-[#D4AF37] hover:bg-[#B8921F] text-[#0F2942] font-bold text-sm transition-colors cursor-pointer"
                      >
                        إرسال طلب التأشيرة
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Live Visa Tracker */}
          <div className="lg:col-span-5 rounded-2xl bg-[#0F2942] text-white p-6">
            <h3 className="font-display text-xl font-bold mb-1.5">تتبع طلب التأشيرة</h3>
            <p className="text-xs text-slate-300 mb-5">
              أدخل رقم المرجع للاطلاع المباشر على حالة ملفك (مثال: NZM-2026-1042)
            </p>

            <form onSubmit={handleTrackLookup} className="flex gap-2 mb-6">
              <input
                type="text"
                value={trackCode}
                onChange={(e) => setTrackCode(e.target.value)}
                placeholder="NZM-2026-1042"
                className="flex-1 h-11 rounded-xl bg-white/10 border border-white/20 px-3.5 text-sm text-white placeholder:text-slate-400 tabular-nums outline-none focus:border-[#D4AF37]"
              />
              <button
                type="submit"
                className="h-11 px-4 rounded-xl bg-[#D4AF37] hover:bg-[#B8921F] text-[#0F2942] font-bold text-sm inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Search className="w-4 h-4" />
                <span>بحث</span>
              </button>
            </form>

            {trackNotFound && (
              <p className="text-sm text-amber-200 bg-white/10 rounded-xl p-4">
                لم يتم العثور على طلب بهذا الرقم. جرّب الرمز التجريبي{' '}
                <button
                  type="button"
                  onClick={() => {
                    setTrackCode('NZM-2026-1042');
                    setTrackedResult(applications[0] || null);
                    setTrackNotFound(false);
                  }}
                  className="underline font-semibold text-[#D4AF37] cursor-pointer"
                >
                  NZM-2026-1042
                </button>{' '}
                أو NZM-2026-1088.
              </p>
            )}

            {trackedResult && (
              <div className="space-y-5">
                <div className="pb-4 border-b border-white/15 flex items-start justify-between gap-3">
                  <div>
                    <div className="text-xs text-[#D4AF37] font-semibold tabular-nums">
                      {trackedResult.referenceCode}
                    </div>
                    <div className="font-display text-lg font-bold mt-0.5">
                      {trackedResult.applicantName}
                    </div>
                    <div className="text-xs text-slate-300 mt-1">
                      {trackedResult.countryAr} · {trackedResult.visaTypeAr}
                    </div>
                  </div>
                  <div className="text-end text-xs text-slate-300 tabular-nums">
                    {formatDateAr(trackedResult.travelDate, locale)}
                  </div>
                </div>

                {/* Progress Timeline */}
                <ol className="space-y-3.5">
                  {VISA_STEPS_LABELS.map((label, idx) => {
                    const done = idx <= trackedResult.statusStepIndex;
                    return (
                      <li key={label} className="flex items-center gap-3">
                        <span
                          className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                            done
                              ? 'bg-[#059669] text-white'
                              : 'bg-white/10 text-slate-400'
                          }`}
                        >
                          {done ? <CheckCircle2 className="w-3.5 h-3.5" /> : idx + 1}
                        </span>
                        <span
                          className={`text-sm font-medium ${
                            done ? 'text-white' : 'text-slate-400'
                          }`}
                        >
                          {label}
                        </span>
                      </li>
                    );
                  })}
                </ol>

                <p className="text-xs text-slate-200 leading-relaxed pt-3 border-t border-white/15">
                  {trackedResult.notesAr}
                </p>
              </div>
            )}

            {/* Quick sample code shortcuts */}
            <div className="mt-6 pt-4 border-t border-white/15 flex flex-wrap items-center gap-2 text-xs text-slate-300">
              <span>رموز تجربة سريعة:</span>
              {applications.slice(0, 3).map((app) => (
                <button
                  key={app.referenceCode}
                  type="button"
                  onClick={() => {
                    setTrackCode(app.referenceCode);
                    setTrackedResult(app);
                    setTrackNotFound(false);
                  }}
                  className="text-[#D4AF37] hover:underline tabular-nums cursor-pointer"
                >
                  {app.referenceCode}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
