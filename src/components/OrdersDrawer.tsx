import { useEffect } from 'react';
import { PackageCheck, X } from 'lucide-react';
import { PAYMENT_METHODS } from '../data/products';
import { Order } from '../types/store';
import { formatEgp } from '../utils/format';

interface OrdersDrawerProps {
  open: boolean;
  orders: Order[];
  onClose: () => void;
  onGoShop: () => void;
}

const STATUS_LABELS: Record<Order['status'], string> = {
  pending_payment: 'بانتظار تأكيد الدفع',
  confirmed: 'تم التأكيد · قيد التجهيز',
  preparing: 'يُحضّر طازجاً الآن',
};

export function OrdersDrawer({ open, orders, onClose, onGoShop }: OrdersDrawerProps) {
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
      className="fixed inset-0 z-50 flex justify-start bg-black/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="طلباتي السابقة"
      onClick={onClose}
      data-scroll-lock="true"
    >
      <div
        className="w-full max-w-md h-full bg-[#1b0607] border-l border-[#F8EEE6]/14 text-[#F8EEE6] flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        data-scroll-lock="true"
      >
        <div className="px-6 py-5 border-b border-[#F8EEE6]/12 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <PackageCheck className="w-5 h-5 text-[#D28A6A]" aria-hidden="true" />
            <h2 className="ruqaa text-3xl text-[#F8EEE6]">طلباتي</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق الطلبات"
            className="w-9 h-9 rounded-full border border-[#F8EEE6]/18 flex items-center justify-center hover:bg-[#F8EEE6] hover:text-[#1e0708] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {orders.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <PackageCheck className="w-10 h-10 text-[#D28A6A]/55 mb-4" aria-hidden="true" />
              <p className="ruqaa text-3xl text-[#F8EEE6]">لا توجد طلبات بعد</p>
              <p className="text-sm text-[#F8EEE6]/65 mt-2">
                ستظهر جميع طلباتك وإيصالات الدفع هنا لمتابعتها بسهولة.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onGoShop();
                }}
                className="mt-6 pill-btn-solid h-11 px-7 text-sm"
              >
                ابدأ التسوق الآن
              </button>
            </div>
          ) : (
            orders.map((order) => {
              const methodTitle =
                PAYMENT_METHODS.find((m) => m.id === order.payment.method)?.title ?? '';
              const dateText = new Date(order.createdAt).toLocaleDateString('ar-EG', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              });

              return (
                <div
                  key={order.id}
                  className="p-4 rounded-xl bg-[#25090a] border border-[#F8EEE6]/12 space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-sm font-bold text-[#F8EEE6] tabular-nums" dir="ltr">
                        #{order.id}
                      </div>
                      <div className="text-xs text-[#F8EEE6]/58 mt-0.5">{dateText}</div>
                    </div>
                    <span className="text-xs text-[#D28A6A] font-medium">
                      {STATUS_LABELS[order.status]}
                    </span>
                  </div>

                  <div className="space-y-1.5 text-xs text-[#F8EEE6]/78 border-t border-[#F8EEE6]/8 pt-2.5">
                    {order.items.map((item) => (
                      <div key={item.key} className="flex justify-between gap-2">
                        <span className="truncate">
                          {item.name} ({item.variantLabel}) × {item.quantity}
                        </span>
                        <span className="tabular-nums whitespace-nowrap">
                          {formatEgp(item.unitPriceEgp * item.quantity)}
                        </span>
                      </div>
                    ))}
                  </div>

                  {order.payment.fawryCode && (
                    <div className="text-xs text-[#D28A6A] pt-1 tabular-nums">
                      كود فوري: <strong dir="ltr">{order.payment.fawryCode}</strong>
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-2.5 border-t border-[#F8EEE6]/8 text-xs">
                    <span className="text-[#F8EEE6]/60 truncate max-w-[60%]">{methodTitle}</span>
                    <span className="text-sm font-bold text-[#F8EEE6] tabular-nums">
                      {formatEgp(order.totalEgp)}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
