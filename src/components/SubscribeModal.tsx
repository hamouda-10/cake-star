import { useEffect, useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';

interface SubscribeModalProps {
  open: boolean;
  onClose: () => void;
}

export function SubscribeModal({ open, onClose }: SubscribeModalProps) {
  const [contact, setContact] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setSubmitted(false);
    setError('');
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = contact.trim();
    if (val.length < 5) {
      setError('يرجى إدخال بريد إلكتروني أو رقم واتساب صحيح.');
      return;
    }
    setError('');
    setSubmitted(true);
    try {
      localStorage.setItem('rubelle_subscribed_contact', val);
    } catch {
      // ignore storage errors
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="الاشتراك في إصدارات روبيل"
      onClick={onClose}
      data-scroll-lock="true"
    >
      <div
        className="w-full max-w-md bg-[#1f0708] border border-[#F8EEE6]/16 rounded-2xl p-6 sm:p-8 text-[#F8EEE6] shadow-2xl relative"
        onClick={(e) => e.stopPropagation()}
        data-scroll-lock="true"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="إغلاق نافذة الاشتراك"
          className="absolute top-4 left-4 w-9 h-9 rounded-full border border-[#F8EEE6]/18 flex items-center justify-center hover:bg-[#F8EEE6] hover:text-[#1e0708] transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {submitted ? (
          <div className="text-center py-4">
            <CheckCircle2 className="w-12 h-12 text-[#86efac] mx-auto" aria-hidden="true" />
            <h3 className="ruqaa text-3xl mt-4">أهلاً بك في عائلة روبيل</h3>
            <p className="text-sm text-[#F8EEE6]/78 mt-2 leading-relaxed">
              سنخبرك أولاً بإصدارات الفراولة الموسمية. استخدم كود الخصم{' '}
              <strong className="text-[#D28A6A]" dir="ltr">
                RUBELLE10
              </strong>{' '}
              لخصم ١٠٪ على طلبك الأول.
            </p>
            <button type="button" onClick={onClose} className="mt-6 pill-btn-solid h-11 px-8 text-sm">
              حسناً
            </button>
          </div>
        ) : (
          <>
            <p className="text-xs text-[#D28A6A]">قائمة الإصدارات الحصرية</p>
            <h2 className="ruqaa text-4xl text-[#F8EEE6] mt-2 leading-[1.2]">
              كن أول من يتذوق جديدنا
            </h2>
            <p className="text-sm text-[#F8EEE6]/75 mt-3 leading-relaxed">
              اشترك لتصلك مواعيد الدفعات اليومية المحدودة وخصومات الأعياد، واحصل فوراً على كود خصم
              ١٠٪ لطلبك الأول.
            </p>

            <form onSubmit={handleSubmit} className="mt-5 space-y-3">
              <input
                type="text"
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder="بريدك الإلكتروني أو رقم الواتساب"
                className="w-full h-11 px-4 rounded-xl bg-[#2a0a0b] border border-[#F8EEE6]/18 text-sm text-[#F8EEE6] placeholder:text-[#F8EEE6]/40 focus:outline-none focus:border-[#D28A6A]"
              />
              {error && <p className="text-xs text-[#fca5a5]">{error}</p>}
              <button type="submit" className="w-full pill-btn-solid h-11 text-sm">
                اشترك الآن واحصل على الخصم
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
