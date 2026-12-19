import { useMemo, useState } from 'react';
import { CreditCard, Plus, Search, ShieldCheck, Sparkles, Truck } from 'lucide-react';
import { FREE_SHIPPING_THRESHOLD_EGP, PRODUCTS } from '../data/products';
import { Product, ProductCategory } from '../types/store';
import { formatEgp } from '../utils/format';

interface ShopSectionProps {
  onSelectProduct: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
  onOpenCart: () => void;
  cartCount: number;
}

const CATEGORIES: { id: ProductCategory; label: string }[] = [
  { id: 'all', label: 'جميع الإبداعات' },
  { id: 'cakes', label: 'كيك وتورت' },
  { id: 'cups', label: 'أكواب وفيرين' },
  { id: 'boxes', label: 'بوكسات هدايا' },
];

type SortOption = 'featured' | 'price_asc' | 'price_desc';

export function ShopSection({
  onSelectProduct,
  onQuickAdd,
  onOpenCart,
  cartCount,
}: ShopSectionProps) {
  const [category, setCategory] = useState<ProductCategory>('all');
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = PRODUCTS.filter((product) => {
      const matchCat = category === 'all' || product.category === category;
      if (!matchCat) return false;
      if (!q) return true;
      return (
        product.name.toLowerCase().includes(q) ||
        product.tagline.toLowerCase().includes(q) ||
        product.categoryLabel.toLowerCase().includes(q)
      );
    });

    if (sortBy === 'price_asc') {
      return [...list].sort(
        (a, b) =>
          (a.variants.find((v) => v.id === a.defaultVariantId)?.priceEgp ?? a.variants[0].priceEgp) -
          (b.variants.find((v) => v.id === b.defaultVariantId)?.priceEgp ?? b.variants[0].priceEgp)
      );
    }
    if (sortBy === 'price_desc') {
      return [...list].sort(
        (a, b) =>
          (b.variants.find((v) => v.id === b.defaultVariantId)?.priceEgp ?? b.variants[0].priceEgp) -
          (a.variants.find((v) => v.id === a.defaultVariantId)?.priceEgp ?? a.variants[0].priceEgp)
      );
    }
    return list;
  }, [category, query, sortBy]);

  return (
    <section id="shop" className="s-shop py-20 md:py-28 px-5 sm:px-8 lg:px-14" aria-label="متجر روبيل">
      <div className="max-w-[1280px] mx-auto">
        {/* Section Heading */}
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 pb-10 border-b border-[#F8EEE6]/12">
          <div className="max-w-2xl">
            <p className="text-sm text-[#D28A6A] font-medium mb-3">
              متجر روبيل · الأسعار بالجنيه المصري
            </p>
            <h2 className="ruqaa text-4xl sm:text-5xl lg:text-6xl text-[#F8EEE6] leading-[1.2] text-balance">
              تشكيلة الفراولة والكريمة الفاخرة
            </h2>
            <p className="mt-4 text-base sm:text-lg text-[#F8EEE6]/78 leading-relaxed max-w-[58ch]">
              كل قطعة تُحضّر طازجة صباح يوم التسليم بفراولة بلدي مختارة وكريمة فرنسية طبيعية.
              اختر الحجم المناسب لمناسبتك وادفع بسهولة بالجنيه المصري.
            </p>
          </div>

          <div className="flex items-center gap-4 text-sm text-[#F8EEE6]/75 shrink-0">
            <span className="tabular-nums">كود خصم ١٠٪:</span>
            <button
              type="button"
              onClick={onOpenCart}
              className="px-3.5 py-2 border border-[#D28A6A]/50 rounded-md text-[#F8EEE6] hover:bg-[#D28A6A] hover:text-[#1e0708] transition-colors font-semibold tracking-wider cursor-pointer"
              dir="ltr"
            >
              RUBELLE10
            </button>
          </div>
        </div>

        {/* Service Guarantees Strip (clean unboxed typographic row) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 py-8 border-b border-[#F8EEE6]/10">
          <div className="flex items-start gap-3.5">
            <Truck className="w-5 h-5 text-[#D28A6A] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <div className="text-sm font-semibold text-[#F8EEE6]">توصيل مبرّد في نفس اليوم</div>
              <div className="text-xs text-[#F8EEE6]/65 mt-1 tabular-nums">
                القاهرة والجيزة خلال ٣ – ٥ ساعات · مجاني فوق {formatEgp(FREE_SHIPPING_THRESHOLD_EGP)}
              </div>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <CreditCard className="w-5 h-5 text-[#D28A6A] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <div className="text-sm font-semibold text-[#F8EEE6]">خيارات دفع مصرية متنوعة</div>
              <div className="text-xs text-[#F8EEE6]/65 mt-1">
                ميزة · فيزا · إنستاباي · محافظ إلكترونية · فوري · عند الاستلام
              </div>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <Sparkles className="w-5 h-5 text-[#D28A6A] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <div className="text-sm font-semibold text-[#F8EEE6]">إهداء بخط الرقعة</div>
              <div className="text-xs text-[#F8EEE6]/65 mt-1">
                أضف رسالة شخصية تُكتب بعناية داخل عبوة روبيل مجاناً
              </div>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <ShieldCheck className="w-5 h-5 text-[#D28A6A] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <div className="text-sm font-semibold text-[#F8EEE6]">مكونات طبيعية يومية</div>
              <div className="text-xs text-[#F8EEE6]/65 mt-1">
                بدون مواد حافظة · يُحفظ ويُنقل بدرجة حرارة ٤° مئوية
              </div>
            </div>
          </div>
        </div>

        {/* Interactive Filter Bar */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 py-8">
          <div
            className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0"
            role="tablist"
            aria-label="تصنيفات الحلويات"
          >
            {CATEGORIES.map((cat) => {
              const active = category === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setCategory(cat.id)}
                  className={`px-4 py-2.5 text-sm font-medium rounded-full whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#F8EEE6] text-[#1e0708]'
                      : 'bg-[#2a0b0c] text-[#F8EEE6]/82 hover:bg-[#3c1012] border border-[#F8EEE6]/12'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <label className="relative flex-1 sm:w-64">
              <Search
                className="w-4 h-4 text-[#F8EEE6]/50 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="ابحث عن كيك أو تارت أو بوكس..."
                className="w-full h-11 pr-10 pl-4 rounded-full bg-[#26090a] border border-[#F8EEE6]/16 text-sm text-[#F8EEE6] placeholder:text-[#F8EEE6]/45 focus:outline-none focus:border-[#D28A6A] transition-colors"
              />
            </label>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label="ترتيب المنتجات"
              className="h-11 px-4 rounded-full bg-[#26090a] border border-[#F8EEE6]/16 text-sm text-[#F8EEE6] focus:outline-none focus:border-[#D28A6A] cursor-pointer"
            >
              <option value="featured">الأكثر تميزاً</option>
              <option value="price_asc">السعر: من الأقل إلى الأعلى</option>
              <option value="price_desc">السعر: من الأعلى إلى الأقل</option>
            </select>
          </div>
        </div>

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="py-20 text-center border border-[#F8EEE6]/10 rounded-xl bg-[#220708]/60">
            <p className="ruqaa text-3xl text-[#F8EEE6]">لم نعثر على نتائج مطابقة</p>
            <p className="text-sm text-[#F8EEE6]/65 mt-2">
              جرّب البحث بكلمة أخرى أو اعرض جميع إبداعات روبيل.
            </p>
            <button
              type="button"
              onClick={() => {
                setCategory('all');
                setQuery('');
              }}
              className="mt-6 pill-btn h-11 px-6 text-sm"
            >
              عرض كل المنتجات
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7 lg:gap-8">
            {filteredProducts.map((product) => {
              const defaultVariant =
                product.variants.find((v) => v.id === product.defaultVariantId) ?? product.variants[0];
              const minPrice = Math.min(...product.variants.map((v) => v.priceEgp));
              const hasMultiple = product.variants.length > 1;
              const imgFailed = imgErrors[product.id];

              return (
                <article
                  key={product.id}
                  className="group flex flex-col bg-[#240809] border border-[#F8EEE6]/10 rounded-xl overflow-hidden transition-transform duration-200 hover:-translate-y-1 hover:border-[#D28A6A]/45"
                >
                  {/* Product Image */}
                  <button
                    type="button"
                    onClick={() => onSelectProduct(product)}
                    className="relative aspect-[4/3] w-full overflow-hidden bg-[#1a0506] text-right cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D28A6A]"
                    aria-label={`عرض تفاصيل ${product.name}`}
                  >
                    {!imgFailed ? (
                      <img
                        src={product.image}
                        alt={product.name}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        onError={() => setImgErrors((prev) => ({ ...prev, [product.id]: true }))}
                        className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#4c0e0f] via-[#2b090a] to-[#1a0506] p-6 text-center">
                        <span className="ruqaa text-3xl text-[#F8EEE6]">{product.name}</span>
                        <span className="text-xs text-[#D28A6A] mt-2">{product.categoryLabel}</span>
                      </div>
                    )}
                    <div
                      className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#240809]/80 to-transparent pointer-events-none"
                      aria-hidden="true"
                    />
                  </button>

                  {/* Product Card Body (identical field order across all cards) */}
                  <div className="flex flex-col flex-1 p-5 sm:p-6">
                    <div className="text-xs text-[#D28A6A] flex items-center gap-2">
                      <span>{product.categoryLabel}</span>
                      {product.featuredNote && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{product.featuredNote}</span>
                        </>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectProduct(product)}
                      className="text-right mt-2 cursor-pointer focus:outline-none"
                    >
                      <h3 className="ruqaa text-2xl sm:text-[26px] text-[#F8EEE6] leading-[1.35] group-hover:text-[#F7E5D9] transition-colors">
                        {product.name}
                      </h3>
                    </button>

                    <p className="text-sm text-[#F8EEE6]/70 mt-2 leading-relaxed line-clamp-2">
                      {product.tagline}
                    </p>

                    <div className="mt-auto pt-5 flex items-end justify-between gap-4 border-t border-[#F8EEE6]/8">
                      <div>
                        <div className="text-xs text-[#F8EEE6]/55">
                          {hasMultiple ? `تبدأ من · ${defaultVariant.label}` : defaultVariant.label}
                        </div>
                        <div className="text-xl font-semibold text-[#F8EEE6] tabular-nums mt-0.5">
                          {formatEgp(hasMultiple ? minPrice : defaultVariant.priceEgp)}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => onSelectProduct(product)}
                          className="h-10 px-3.5 rounded-full text-xs font-medium text-[#F8EEE6]/88 border border-[#F8EEE6]/22 hover:border-[#F8EEE6] transition-colors whitespace-nowrap cursor-pointer"
                        >
                          التفاصيل
                        </button>
                        <button
                          type="button"
                          onClick={() => onQuickAdd(product)}
                          aria-label={`أضف ${product.name} إلى السلة`}
                          className="h-10 px-4 rounded-full bg-[#F8EEE6] text-[#1e0708] hover:bg-[#D28A6A] transition-colors text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                        >
                          <Plus className="w-4 h-4 stroke-[2.2]" aria-hidden="true" />
                          <span>أضف</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Quiet Cart Prompt Bar if user has items */}
        {cartCount > 0 && (
          <div className="mt-12 p-5 sm:p-6 rounded-xl bg-[#2a0a0b] border border-[#D28A6A]/35 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <p className="text-base font-semibold text-[#F8EEE6] tabular-nums">
                لديك {cartCount} {cartCount === 1 ? 'منتج' : cartCount === 2 ? 'منتجان' : 'منتجات'} في سلة روبيل
              </p>
              <p className="text-xs text-[#F8EEE6]/70 mt-1">
                أكمل طلبك الآن عبر ميزة، فيزا، إنستاباي، المحافظ الإلكترونية، فوري، أو الدفع عند الاستلام.
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenCart}
              className="pill-btn-solid h-11 px-7 text-sm shrink-0"
            >
              مراجعة السلة وإتمام الدفع
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
