import { useEffect, useState } from 'react';
import { ChevronDown, MessageCircle, X } from 'lucide-react';
import { CONCIERGE_FAQS } from '../data/products';

interface ConciergeDrawerProps {
  open: boolean;
  onClose: () => void;
  onOpenOrders: () => void;
}

export function ConciergeDrawer({ open, onClose, onOpenOrders }: ConciergeDrawerProps) {
  const [openId, setOpenId] = useState<string>(CONCIERGE_FAQS[0].id);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-end p-4 sm:p-6 bg-black/55 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="المساعدة الفورية من روبيل"
      onClick={onClose}
      data-scroll-lock="true"
    >
      <div
        className="w-full max-w-sm max-h-[82vh] bg-[#1f0708] border border-[#F8EEE6]/16 rounded-2xl text-[#F8EEE6] shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
        data-scroll-lock="true"
      >
        <div className="px-5 py-4 bg-[#2c0b0d] border-b border-[#F8EEE6]/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <MessageCircle className="w-5 h-5 text-[#D28A6A]" aria-hidden="true" />
            <div>
              <div className="ruqaa text-2xl leading-none">خدمة ضيوف روبيل</div>
              <div className="text-[11px] text-[#F8EEE6]/65 mt-1">إجابات فورية عن الطلب والدفع والتوصيل</div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق نافذة المساعدة"
            className="w-8 h-8 rounded-full border border-[#F8EEE6]/20 flex items-center justify-center hover:bg-[#F8EEE6] hover:text-[#1e0708] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
          {CONCIERGE_FAQS.map((faq) => {
            const expanded = openId === faq.id;
            return (
              <div
                key={faq.id}
                className="rounded-xl border border-[#F8EEE6]/12 bg-[#27090a] overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenId(expanded ? '' : faq.id)}
                  className="w-full px-4 py-3 text-right flex items-center justify-between gap-2 text-sm font-medium text-[#F8EEE6] cursor-pointer"
                >
                  <span>{faq.question}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#D28A6A] shrink-0 transition-transform ${
                      expanded ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {expanded && (
                  <p className="px-4 pb-3.5 text-xs text-[#F8EEE6]/78 leading-relaxed border-t border-[#F8EEE6]/8 pt-2.5">
                    {faq.answer}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        <div className="px-5 py-3.5 bg-[#160405] border-t border-[#F8EEE6]/10 flex items-center justify-between gap-3 text-xs">
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenOrders();
            }}
            className="text-[#D28A6A] hover:underline cursor-pointer"
          >
            تتبع طلباتي السابقة
          </button>
          <span className="text-[#F8EEE6]/75 tabular-nums" dir="ltr">
            0100 998 8412
          </span>
        </div>
      </div>
    </div>
  );
}
