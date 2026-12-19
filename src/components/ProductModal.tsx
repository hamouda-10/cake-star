import { useEffect, useState } from 'react';
import { Check, Minus, Plus, Snowflake, X } from 'lucide-react';
import { Product } from '../types/store';
import { formatEgp } from '../utils/format';

interface ProductModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, variantId: string, quantity: number, giftNote?: string) => void;
}

export function ProductModal({ product, onClose, onAddToCart }: ProductModalProps) {
  const [selectedVariantId, setSelectedVariantId] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [giftNote, setGiftNote] = useState('');
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    if (product) {
      setSelectedVariantId(product.defaultVariantId || product.variants[0].id);
      setQuantity(1);
      setGiftNote('');
      setImgFailed(false);
    }
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [product, onClose]);

  if (!product) return null;

  const variant = product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];
  const lineTotal = variant.priceEgp * quantity;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
      onClick={onClose}
      data-scroll-lock="true"
    >
      <div
        className="relative w-full max-w-4xl max-h-[92vh] overflow-y-auto bg-[#1f0708] border border-[#F8EEE6]/16 rounded-2xl text-[#F8EEE6] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        data-scroll-lock="true"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="إغلاق تفاصيل المنتج"
          className="absolute top-4 left-4 z-10 w-10 h-10 rounded-full bg-[#1a0506]/85 border border-[#F8EEE6]/20 flex items-center justify-center text-[#F8EEE6] hover:bg-[#F8EEE6] hover:text-[#1e0708] transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-12">
          {/* Image column */}
          <div className="md:col-span-5 relative bg-[#160405]">
            {!imgFailed ? (
              <img
                src={product.image}
                alt={product.name}
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="w-full h-72 md:h-full object-cover"
              />
            ) : (
              <div className="w-full h-72 md:h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#4c0e0f] to-[#1a0506] p-6 text-center">
                <span className="ruqaa text-3xl text-[#F8EEE6]">{product.name}</span>
              </div>
            )}
          </div>

          {/* Purchase module column */}
          <div className="md:col-span-7 p-6 sm:p-8 flex flex-col">
            <div className="text-xs text-[#D28A6A] flex items-center gap-2">
              <span>{product.categoryLabel}</span>
              <span aria-hidden="true">·</span>
              <span>{product.prepTime}</span>
            </div>

            <h2 id="pdp-title" className="ruqaa text-3xl sm:text-4xl text-[#F8EEE6] mt-2 leading-[1.3]">
              {product.name}
            </h2>

            <div className="mt-3 text-2xl font-semibold text-[#F8EEE6] tabular-nums">
              {formatEgp(variant.priceEgp)}
              <span className="text-sm font-normal text-[#F8EEE6]/60 mr-2">
                ({variant.servings})
              </span>
            </div>

            <p className="mt-4 text-sm text-[#F8EEE6]/80 leading-relaxed">{product.description}</p>

            {/* Variants */}
            <div className="mt-6">
              <div className="text-xs font-semibold text-[#F8EEE6]/90 mb-2.5">اختر الحجم / العبوة</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {product.variants.map((v) => {
                  const active = v.id === variant.id;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setSelectedVariantId(v.id)}
                      className={`p-3 rounded-xl border text-right transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                        active
                          ? 'bg-[#F8EEE6] text-[#1e0708] border-[#F8EEE6]'
                          : 'bg-[#2a0a0b] text-[#F8EEE6] border-[#F8EEE6]/16 hover:border-[#D28A6A]'
                      }`}
                    >
                      <div>
                        <div className="text-sm font-semibold">{v.label}</div>
                        <div className={`text-xs mt-0.5 ${active ? 'text-[#1e0708]/70' : 'text-[#F8EEE6]/60'}`}>
                          {v.servings}
                        </div>
                      </div>
                      <div className="text-sm font-semibold tabular-nums whitespace-nowrap">
                        {formatEgp(v.priceEgp)}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Complimentary gift note */}
            <div className="mt-5">
              <label htmlFor="gift-note" className="block text-xs font-semibold text-[#F8EEE6]/90 mb-2">
                رسالة بطاقة الإهداء (اختياري · مجاناً بخط الرقعة)
              </label>
              <input
                id="gift-note"
                type="text"
                maxLength={120}
                value={giftNote}
                onChange={(e) => setGiftNote(e.target.value)}
                placeholder="مثال: كل عام وأنتِ بألف خير يا مريم..."
                className="w-full h-11 px-4 rounded-xl bg-[#2a0a0b] border border-[#F8EEE6]/16 text-sm text-[#F8EEE6] placeholder:text-[#F8EEE6]/40 focus:outline-none focus:border-[#D28A6A]"
              />
            </div>

            {/* Quantity & Add to Cart */}
            <div className="mt-6 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <div className="inline-flex items-center justify-between h-12 px-2 rounded-full bg-[#2a0a0b] border border-[#F8EEE6]/18 shrink-0">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="إنقاص الكمية"
                  className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-[#F8EEE6]/12 transition-colors cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-10 text-center font-semibold tabular-nums">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                  aria-label="زيادة الكمية"
                  className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-[#F8EEE6]/12 transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  onAddToCart(product, variant.id, quantity, giftNote);
                  onClose();
                }}
                className="pill-btn-solid flex-1 h-12 px-6 text-sm tabular-nums"
              >
                أضف إلى السلة — {formatEgp(lineTotal)}
              </button>
            </div>

            {/* Ingredients & Storage */}
            <div className="mt-7 pt-5 border-t border-[#F8EEE6]/10 space-y-3 text-xs text-[#F8EEE6]/72">
              <div>
                <div className="font-semibold text-[#F8EEE6] mb-1.5">المكونات الرئيسية</div>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {product.ingredients.map((item) => (
                    <li key={item} className="flex items-center gap-1.5">
                      <Check className="w-3.5 h-3.5 text-[#D28A6A] shrink-0" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="flex items-start gap-2 pt-2 text-[#F8EEE6]/65">
                <Snowflake className="w-4 h-4 text-[#D28A6A] shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  {product.storageNote} {product.allergens}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
