import { useState } from 'react';
import { Briefcase, Download, FileCheck2, Trash2, X } from 'lucide-react';
import { BookingRecord, Currency, Locale, VisaApplicationRecord } from '../types';
import { formatDateAr, formatPrice } from '../utils/format';

interface MyBookingsModalProps {
  open: boolean;
  locale: Locale;
  currency: Currency;
  bookings: BookingRecord[];
  visaApplications: VisaApplicationRecord[];
  onClose: () => void;
  onCancelBooking: (id: string) => void;
  onToast: (type: 'success' | 'error' | 'info', msg: string) => void;
}

const BOOKING_TYPE_LABEL: Record<BookingRecord['type'], string> = {
  flight: 'تذكرة طيران',
  hotel: 'حجز فندق',
  package: 'رحلة منظمة',
  umrah: 'برنامج عمرة',
};

const BOOKING_STATUS_LABEL: Record<BookingRecord['status'], string> = {
  confirmed: 'مؤكد',
  pending_payment: 'بانتظار الدفع في الوكالة',
  cancelled: 'ملغى',
};

const VISA_STATUS_LABEL: Record<VisaApplicationRecord['status'], string> = {
  received: 'تم الاستلام',
  reviewing: 'قيد المراجعة',
  embassy: 'في القنصلية',
  approved: 'موافق عليه',
};

export function MyBookingsModal({
  open,
  locale,
  currency,
  bookings,
  visaApplications,
  onClose,
  onCancelBooking,
  onToast,
}: MyBookingsModalProps) {
  const [activeTab, setActiveTab] = useState<'trips' | 'visas'>('trips');

  if (!open) return null;

  const downloadVoucher = (booking: BookingRecord) => {
    const content = [
      '========================================',
      '        Nazim Tour للسياحة والأسفار       ',
      '         قسيمة حجز إلكترونية           ',
      '========================================',
      `رقم المرجع: ${booking.referenceCode}`,
      `نوع الخدمة: ${BOOKING_TYPE_LABEL[booking.type]}`,
      `الرحلة: ${booking.titleAr}`,
      `التفاصيل: ${booking.subtitleAr}`,
      `تاريخ السفر: ${formatDateAr(booking.travelDate, locale)}`,
      `عدد المسافرين: ${booking.travelersCount}`,
      `اسم العميل: ${booking.customerName}`,
      `الهاتف: ${booking.customerPhone}`,
      `البريد الإلكتروني: ${booking.customerEmail}`,
      `طريقة الدفع: ${booking.paymentMethodAr}`,
      `المبلغ الإجمالي: ${formatPrice(booking.totalDzd, currency, locale)}`,
      `الحالة: ${BOOKING_STATUS_LABEL[booking.status]}`,
      '----------------------------------------',
      ...booking.details,
      '----------------------------------------',
      'للاستفسار: 023 45 67 89 | contact@nazimtour.dz',
    ].join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `NazimTour-${booking.referenceCode}.txt`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    onToast('success', `تم تحميل القسيمة الإلكترونية للطلب ${booking.referenceCode}`);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#091B2E]/65 backdrop-blur-sm flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="حجوزاتي"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-white h-full overflow-y-auto shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-6 border-b border-slate-200 flex items-center justify-between sticky top-0 bg-white z-10">
          <div className="flex items-center gap-3">
            <Briefcase className="w-5 h-5 text-[#D4AF37]" />
            <div>
              <h2 className="font-display text-xl font-bold text-[#0F2942]">حجوزاتي</h2>
              <p className="text-xs text-slate-500">
                إدارة الرحلات المؤكدة وتحميل القسائم الإلكترونية ومتابعة التأشيرات
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
            aria-label="إغلاق حجوزاتي"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Sub-tabs */}
        <div className="px-6 pt-4 pb-2 flex items-center gap-2 border-b border-slate-100">
          <button
            type="button"
            onClick={() => setActiveTab('trips')}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
              activeTab === 'trips'
                ? 'bg-[#0F2942] text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            الرحلات والحجوزات ({bookings.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('visas')}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
              activeTab === 'visas'
                ? 'bg-[#0F2942] text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            طلبات التأشيرة ({visaApplications.length})
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4 flex-1">
          {activeTab === 'trips' && (
            <>
              {bookings.length === 0 ? (
                <div className="py-16 text-center text-slate-500">
                  <Briefcase className="w-10 h-10 mx-auto mb-3 text-slate-300" />
                  <p className="font-semibold text-[#0F2942]">لا توجد حجوزات مسجلة حاليًا</p>
                  <p className="text-sm mt-1">
                    اختر رحلتك أو فندقك أو باقة العمرة لإظهارها هنا مع القسيمة الإلكترونية.
                  </p>
                </div>
              ) : (
                bookings.map((bk) => (
                  <article
                    key={bk.id}
                    className="rounded-2xl border border-slate-200 p-5 space-y-3 bg-[#F8FAFC]/50"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="text-xs text-slate-500 tabular-nums">
                          {BOOKING_TYPE_LABEL[bk.type]} · {bk.referenceCode}
                        </div>
                        <h3 className="font-display text-base font-bold text-[#0F2942] mt-0.5">
                          {bk.titleAr}
                        </h3>
                        <p className="text-xs text-slate-600 mt-0.5">{bk.subtitleAr}</p>
                      </div>
                      <span
                        className={`text-xs font-bold ${
                          bk.status === 'confirmed'
                            ? 'text-[#059669]'
                            : bk.status === 'pending_payment'
                            ? 'text-amber-700'
                            : 'text-red-600'
                        }`}
                      >
                        {BOOKING_STATUS_LABEL[bk.status]}
                      </span>
                    </div>

                    <div className="text-xs text-slate-600 flex flex-wrap gap-x-3 gap-y-1 pt-2 border-t border-slate-200/70 tabular-nums">
                      <span>التاريخ: {formatDateAr(bk.travelDate, locale)}</span>
                      <span>·</span>
                      <span>المسافرون: {bk.travelersCount}</span>
                      <span>·</span>
                      <span>الدفع: {bk.paymentMethodAr}</span>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                      <div className="font-display text-lg font-bold text-[#0F2942] tabular-nums">
                        {formatPrice(bk.totalDzd, currency, locale)}
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => downloadVoucher(bk)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0F2942] hover:bg-[#1A3B5C] text-white text-xs font-semibold cursor-pointer transition-colors"
                        >
                          <Download className="w-3.5 h-3.5 text-[#D4AF37]" />
                          <span>تحميل القسيمة</span>
                        </button>
                        {bk.status !== 'cancelled' && (
                          <button
                            type="button"
                            onClick={() => onCancelBooking(bk.id)}
                            className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-slate-200 hover:border-red-300 text-slate-600 hover:text-red-600 text-xs font-medium cursor-pointer transition-colors"
                            aria-label="إلغاء الحجز"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>إلغاء</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                ))
              )}
            </>
          )}

          {activeTab === 'visas' && (
            <div className="space-y-4">
              {visaApplications.map((app) => (
                <article
                  key={app.referenceCode}
                  className="rounded-2xl border border-slate-200 p-5 space-y-2.5 bg-[#F8FAFC]/50"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-xs font-semibold text-[#D4AF37] tabular-nums">
                        {app.referenceCode}
                      </div>
                      <h3 className="font-display text-base font-bold text-[#0F2942]">
                        {app.countryAr}
                      </h3>
                      <p className="text-xs text-slate-600">
                        {app.applicantName} · {app.visaTypeAr}
                      </p>
                    </div>
                    <span
                      className={`text-xs font-bold inline-flex items-center gap-1 ${
                        app.status === 'approved' ? 'text-[#059669]' : 'text-[#0F2942]'
                      }`}
                    >
                      <FileCheck2 className="w-3.5 h-3.5" />
                      {VISA_STATUS_LABEL[app.status]}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 pt-2 border-t border-slate-200/70">
                    {app.notesAr}
                  </p>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
