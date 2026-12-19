import { useEffect, useState } from 'react';
import { Minus, Plus, ShoppingBag, Tag, Trash2, X } from 'lucide-react';
import {
  FREE_SHIPPING_THRESHOLD_EGP,
  GOVERNORATES,
  PROMO_CODE_VALID,
  PROMO_DISCOUNT_RATE,
} from '../data/products';
import { CartItem } from '../types/store';
import { formatEgp } from '../utils/format';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  promoCode: string;
  selectedGovId: string;
  onChangeGov: (govId: string) => void;
  onApplyPromo: (code: string) => { ok: boolean; message: string };
  onRemovePromo: () => void;
  onUpdateQty: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onClose: () => void;
  onCheckout: () => void;
  onGoShop: () => void;
}

export function CartDrawer({
  open,
  items,
  promoCode,
  selectedGovId,
  onChangeGov,
  onApplyPromo,
  onRemovePromo,
  onUpdateQty,
  onRemoveItem,
  onClose,
  onCheckout,
  onGoShop,
}: CartDrawerProps) {
  const [promoInput, setPromoInput] = useState('');
  const [promoFeedback, setPromoFeedback] = useState<{ ok: boolean; message: string } | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const subtotal = items.reduce((sum, item) => sum + item.unitPriceEgp * item.quantity, 0);
  const discount =
    promoCode === PROMO_CODE_VALID ? Math.round(subtotal * PROMO_DISCOUNT_RATE) : 0;
  const afterDiscount = Math.max(0, subtotal - discount);
  const gov = GOVERNORATES.find((g) => g.id === selectedGovId) ?? GOVERNORATES[0];
  const freeShipping = afterDiscount >= FREE_SHIPPING_THRESHOLD_EGP || items.length === 0;
  const shippingFee = freeShipping ? 0 : gov.shippingFeeEgp;
  const remainingForFree = Math.max(0, FREE_SHIPPING_THRESHOLD_EGP - afterDiscount);
  const progressPct = Math.min(100, (afterDiscount / FREE_SHIPPING_THRESHOLD_EGP) * 100);
  const total = afterDiscount + shippingFee;

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const res = onApplyPromo(promoInput);
    setPromoFeedback(res);
    if (res.ok) setPromoInput('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-start bg-black/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="سلة التسوق"
      onClick={onClose}
      data-scroll-lock="true"
    >
      <div
        className="w-full max-w-md h-full bg-[#1b0607] border-l border-[#F8EEE6]/14 text-[#F8EEE6] flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        data-scroll-lock="true"
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#F8EEE6]/12 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#D28A6A]" aria-hidden="true" />
            <h2 className="ruqaa text-3xl text-[#F8EEE6]">سلة التسوق</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق السلة"
            className="w-9 h-9 rounded-full border border-[#F8EEE6]/18 flex items-center justify-center hover:bg-[#F8EEE6] hover:text-[#1e0708] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Free shipping progress */}
        {items.length > 0 && (
          <div className="px-6 py-3.5 bg-[#26090a] border-b border-[#F8EEE6]/10">
            <div className="text-xs text-[#F8EEE6]/82 tabular-nums">
              {freeShipping
                ? 'مبروك! حصلت على شحن مبرّد مجاني لطلبك.'
                : `متبقي ${formatEgp(remainingForFree)} للحصول على شحن مبرّد مجاني.`}
            </div>
            <div className="mt-2 h-1.5 rounded-full bg-[#F8EEE6]/12 overflow-hidden">
              <div
                className="h-full rounded-full bg-[#D28A6A] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}

        {/* Items list */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <ShoppingBag className="w-10 h-10 text-[#D28A6A]/60 mb-4" aria-hidden="true" />
              <p className="ruqaa text-3xl text-[#F8EEE6]">سلتك فارغة حالياً</p>
              <p className="text-sm text-[#F8EEE6]/65 mt-2 max-w-[28ch]">
                استكشف تشكيلة الشورت كيك والتارت وكوليس الفراولة الفاخرة وأضف ما تشتهي.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onGoShop();
                }}
                className="mt-6 pill-btn-solid h-11 px-7 text-sm"
              >
                تصفح المتجر
              </button>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.key}
                className="flex gap-3.5 pb-4 border-b border-[#F8EEE6]/10 last:border-0"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  referrerPolicy="no-referrer"
                  className="w-20 h-20 rounded-lg object-cover bg-[#140405] shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="text-sm font-semibold text-[#F8EEE6] truncate">{item.name}</h3>
                      <p className="text-xs text-[#F8EEE6]/60 mt-0.5">{item.variantLabel}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.key)}
                      aria-label={`حذف ${item.name}`}
                      className="text-[#F8EEE6]/45 hover:text-[#f87171] p-1 transition-colors cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {item.giftNote && (
                    <p className="text-[11px] text-[#D28A6A] mt-1 truncate">
                      رسالة الإهداء: «{item.giftNote}»
                    </p>
                  )}

                  <div className="mt-3 flex items-center justify-between gap-2">
                    <div className="inline-flex items-center h-8 px-1 rounded-full bg-[#2a0a0b] border border-[#F8EEE6]/16">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.key, -1)}
                        aria-label="إنقاص الكمية"
                        className="w-7 h-7 rounded-full flex items-center justify-center hover:bg-[#F8EEE6]/12 cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-7 text-center text-xs font-semibold tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.key, 1)}
                        aria-label="زيادة الكمية"
                        className="w-7 h-7 rounded-full flex items-center justify-center hover:bg-[#F8EEE6]/12 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <span className="text-sm font-semibold text-[#F8EEE6] tabular-nums">
                      {formatEgp(item.unitPriceEgp * item.quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Summary footer */}
        {items.length > 0 && (
          <div className="px-6 py-5 bg-[#150405] border-t border-[#F8EEE6]/12 space-y-4">
            {/* Governorate selector for accurate EGP shipping */}
            <div className="flex items-center justify-between gap-3">
              <label htmlFor="cart-gov" className="text-xs text-[#F8EEE6]/70 shrink-0">
                محافظة التوصيل
              </label>
              <select
                id="cart-gov"
                value={selectedGovId}
                onChange={(e) => onChangeGov(e.target.value)}
                className="h-9 px-3 rounded-lg bg-[#26090a] border border-[#F8EEE6]/16 text-xs text-[#F8EEE6] focus:outline-none focus:border-[#D28A6A] cursor-pointer"
              >
                {GOVERNORATES.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name} ({g.shippingFeeEgp} ج.م)
                  </option>
                ))}
              </select>
            </div>

            {/* Promo code */}
            {promoCode ? (
              <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-[#2b0d0e] border border-[#D28A6A]/45 text-xs">
                <span className="flex items-center gap-1.5 text-[#D28A6A]">
                  <Tag className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>تم تفعيل الكود</span>
                  <strong dir="ltr">{promoCode}</strong>
                  <span>(خصم ١٠٪)</span>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onRemovePromo();
                    setPromoFeedback(null);
                  }}
                  className="text-[#F8EEE6]/60 hover:text-[#F8EEE6] cursor-pointer"
                >
                  إزالة
                </button>
              </div>
            ) : (
              <div>
                <form onSubmit={handleApplyPromo} className="flex gap-2">
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                    placeholder="كود الخصم (RUBELLE10)"
                    dir="ltr"
                    className="flex-1 h-9 px-3 rounded-lg bg-[#26090a] border border-[#F8EEE6]/16 text-xs text-[#F8EEE6] placeholder:text-[#F8EEE6]/40 focus:outline-none focus:border-[#D28A6A]"
                  />
                  <button
                    type="submit"
                    className="h-9 px-4 rounded-lg border border-[#F8EEE6]/25 text-xs font-medium hover:bg-[#F8EEE6] hover:text-[#1e0708] transition-colors cursor-pointer"
                  >
                    تطبيق
                  </button>
                </form>
                {promoFeedback && (
                  <p className={`text-[11px] mt-1.5 ${promoFeedback.ok ? 'text-[#86efac]' : 'text-[#fca5a5]'}`}>
                    {promoFeedback.message}
                  </p>
                )}
              </div>
            )}

            {/* Totals */}
            <div className="space-y-2 text-sm border-t border-[#F8EEE6]/10 pt-3">
              <div className="flex justify-between text-[#F8EEE6]/75">
                <span>المجموع الفرعي</span>
                <span className="tabular-nums">{formatEgp(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-[#86efac]">
                  <span>الخصم (١٠٪)</span>
                  <span className="tabular-nums">− {formatEgp(discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#F8EEE6]/75">
                <span>التوصيل المبرّد ({gov.name})</span>
                <span className="tabular-nums">{freeShipping ? 'مجاني' : formatEgp(shippingFee)}</span>
              </div>
              <div className="flex justify-between text-base font-bold text-[#F8EEE6] pt-2 border-t border-[#F8EEE6]/10">
                <span>الإجمالي المستحق</span>
                <span className="tabular-nums">{formatEgp(total)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={onCheckout}
              className="w-full pill-btn-solid h-12 text-sm font-semibold"
            >
              إتمام الطلب واختيار طريقة الدفع
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
