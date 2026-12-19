import { useEffect } from 'react';
import { X } from 'lucide-react';

interface MobileMenuDrawerProps {
  open: boolean;
  cartCount: number;
  ordersCount: number;
  onClose: () => void;
  onScrollToStory: (s: number) => void;
  onGoShop: () => void;
  onOpenCart: () => void;
  onOpenOrders: () => void;
  onOpenSubscribe: () => void;
}

export function MobileMenuDrawer({
  open,
  cartCount,
  ordersCount,
  onClose,
  onScrollToStory,
  onGoShop,
  onOpenCart,
  onOpenOrders,
  onOpenSubscribe,
}: MobileMenuDrawerProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const act = (fn: () => void) => {
    onClose();
    fn();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="قائمة التنقل"
      onClick={onClose}
      data-scroll-lock="true"
    >
      <div
        className="w-full max-w-xs h-full bg-[#1a0506] border-r border-[#F8EEE6]/14 text-[#F8EEE6] flex flex-col p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        data-scroll-lock="true"
      >
        <div className="flex items-center justify-between pb-5 border-b border-[#F8EEE6]/12">
          <span className="ruqaa text-3xl">روبيل</span>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق القائمة"
            className="w-9 h-9 rounded-full border border-[#F8EEE6]/20 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <nav className="py-6 space-y-1 flex-1" aria-label="أقسام الموقع">
          <div className="text-[11px] text-[#D28A6A] mb-2">فصول الحكاية</div>
          {[
            { label: 'الفصل ١ — الفراولة', s: 0 },
            { label: 'قوام الكوليس المخملي', s: 1.0 },
            { label: 'الفصل ٢ — الكريمة', s: 1.68 },
            { label: 'الفصل ٣ — شورت كيك', s: 3.1 },
          ].map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => act(() => onScrollToStory(item.s))}
              className="w-full text-right py-2.5 ruqaa text-2xl text-[#F8EEE6] hover:text-[#D28A6A] transition-colors cursor-pointer"
            >
              {item.label}
            </button>
          ))}

          <div className="border-t border-[#F8EEE6]/12 my-5 pt-5 space-y-2.5 text-sm">
            <button
              type="button"
              onClick={() => act(onGoShop)}
              className="w-full text-right py-2 font-semibold text-[#F8EEE6] hover:text-[#D28A6A] cursor-pointer"
            >
              تصفح المتجر الكامل
            </button>
            <button
              type="button"
              onClick={() => act(onOpenCart)}
              className="w-full text-right py-2 text-[#F8EEE6]/85 hover:text-[#D28A6A] tabular-nums cursor-pointer"
            >
              سلة التسوق ({cartCount})
            </button>
            <button
              type="button"
              onClick={() => act(onOpenOrders)}
              className="w-full text-right py-2 text-[#F8EEE6]/85 hover:text-[#D28A6A] tabular-nums cursor-pointer"
            >
              طلباتي السابقة ({ordersCount})
            </button>
            <button
              type="button"
              onClick={() => act(onOpenSubscribe)}
              className="w-full text-right py-2 text-[#F8EEE6]/85 hover:text-[#D28A6A] cursor-pointer"
            >
              اشترك في الإصدارات الموسمية
            </button>
          </div>
        </nav>

        <div className="pt-4 border-t border-[#F8EEE6]/10 text-xs text-[#F8EEE6]/55">
          الزمالك — القاهرة، مصر · توصيل يومي مبرّد
        </div>
      </div>
    </div>
  );
}
