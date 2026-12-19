/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { ConciergeDrawer } from './components/ConciergeDrawer';
import { Footer } from './components/Footer';
import { MobileMenuDrawer } from './components/MobileMenuDrawer';
import { OrdersDrawer } from './components/OrdersDrawer';
import { ProductModal } from './components/ProductModal';
import { ScrollStoryChrome } from './components/ScrollStoryChrome';
import { ScrollStorySections } from './components/ScrollStorySections';
import { ShopSection } from './components/ShopSection';
import { SubscribeModal } from './components/SubscribeModal';
import { GOVERNORATES, PROMO_CODE_VALID } from './data/products';
import { initRubelleStage, StageController } from './engine/rubelleStage';
import { CartItem, Order, Product } from './types/store';
import { makeCartKey } from './utils/format';

const CART_STORAGE_KEY = 'rubelle_cart_v1';
const ORDERS_STORAGE_KEY = 'rubelle_orders_v1';

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const stageRef = useRef<StageController | null>(null);

  const [cart, setCart] = useState<CartItem[]>(() => loadJson<CartItem[]>(CART_STORAGE_KEY, []));
  const [orders, setOrders] = useState<Order[]>(() => loadJson<Order[]>(ORDERS_STORAGE_KEY, []));
  const [promoCode, setPromoCode] = useState('');
  const [selectedGovId, setSelectedGovId] = useState(GOVERNORATES[0].id);

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [ordersOpen, setOrdersOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [subscribeOpen, setSubscribeOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    stageRef.current = initRubelleStage();
    return () => {
      stageRef.current?.destroy();
      stageRef.current = null;
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
    } catch {
      // ignore storage errors
    }
  }, [orders]);

  const showToast = (message: string) => {
    setToast(message);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2600);
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleAddToCart = (
    product: Product,
    variantId: string,
    quantity: number,
    giftNote?: string
  ) => {
    const variant = product.variants.find((v) => v.id === variantId) ?? product.variants[0];
    const cleanNote = giftNote?.trim() || undefined;
    const key = makeCartKey(product.id, variant.id, cleanNote);

    setCart((prev) => {
      const idx = prev.findIndex((item) => item.key === key);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: Math.min(20, next[idx].quantity + quantity) };
        return next;
      }
      return [
        ...prev,
        {
          key,
          productId: product.id,
          variantId: variant.id,
          name: product.name,
          variantLabel: variant.label,
          unitPriceEgp: variant.priceEgp,
          image: product.image,
          quantity,
          giftNote: cleanNote,
        },
      ];
    });

    showToast(`أُضيف «${product.name}» إلى سلة التسوق`);
  };

  const handleQuickAdd = (product: Product) => {
    const defaultId = product.defaultVariantId || product.variants[0].id;
    handleAddToCart(product, defaultId, 1);
  };

  const handleUpdateQty = (key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => (item.key === key ? { ...item, quantity: item.quantity + delta } : item))
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  };

  const handleApplyPromo = (raw: string) => {
    const code = raw.trim().toUpperCase();
    if (!code) return { ok: false, message: 'يرجى إدخال كود الخصم أولاً.' };
    if (code === PROMO_CODE_VALID) {
      setPromoCode(code);
      return { ok: true, message: 'تم تفعيل خصم ١٠٪ بنجاح!' };
    }
    return { ok: false, message: 'الكود غير صحيح. جرّب RUBELLE10 للحصول على خصم ١٠٪.' };
  };

  const handleOrderPlaced = (order: Order) => {
    setOrders((prev) => [order, ...prev]);
    setCart([]);
    setPromoCode('');
    showToast(`تم تأكيد طلبك #${order.id}`);
  };

  const scrollToStory = (sTarget: number) => {
    if (stageRef.current) {
      stageRef.current.scrollToStory(sTarget);
    } else {
      window.scrollTo({ top: sTarget * window.innerHeight, behavior: 'smooth' });
    }
  };

  const goShop = () => {
    if (stageRef.current) {
      stageRef.current.scrollToElement('shop');
    } else {
      document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <>
      <ScrollStoryChrome
        cartCount={cartCount}
        ordersCount={orders.length}
        onGoHome={() => scrollToStory(0)}
        onGoShop={goShop}
        onOpenCart={() => setCartOpen(true)}
        onOpenOrders={() => setOrdersOpen(true)}
        onOpenSubscribe={() => setSubscribeOpen(true)}
        onOpenMenu={() => setMenuOpen(true)}
        onOpenChat={() => setChatOpen(true)}
      />

      <main>
        <ScrollStorySections onScrollToStory={scrollToStory} onGoShop={goShop} />
        <ShopSection
          onSelectProduct={setSelectedProduct}
          onQuickAdd={handleQuickAdd}
          onOpenCart={() => setCartOpen(true)}
          cartCount={cartCount}
        />
      </main>

      <Footer
        onGoHome={() => scrollToStory(0)}
        onGoShop={goShop}
        onOpenOrders={() => setOrdersOpen(true)}
        onOpenSubscribe={() => setSubscribeOpen(true)}
        onOpenChat={() => setChatOpen(true)}
      />

      {/* Interactive Store & Utility Overlays */}
      <ProductModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={handleAddToCart}
      />

      <CartDrawer
        open={cartOpen}
        items={cart}
        promoCode={promoCode}
        selectedGovId={selectedGovId}
        onChangeGov={setSelectedGovId}
        onApplyPromo={handleApplyPromo}
        onRemovePromo={() => setPromoCode('')}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClose={() => setCartOpen(false)}
        onCheckout={() => {
          setCartOpen(false);
          setCheckoutOpen(true);
        }}
        onGoShop={goShop}
      />

      <CheckoutModal
        open={checkoutOpen}
        items={cart}
        promoCode={promoCode}
        selectedGovId={selectedGovId}
        onChangeGov={setSelectedGovId}
        onClose={() => setCheckoutOpen(false)}
        onOrderPlaced={handleOrderPlaced}
      />

      <OrdersDrawer
        open={ordersOpen}
        orders={orders}
        onClose={() => setOrdersOpen(false)}
        onGoShop={goShop}
      />

      <ConciergeDrawer
        open={chatOpen}
        onClose={() => setChatOpen(false)}
        onOpenOrders={() => setOrdersOpen(true)}
      />

      <SubscribeModal open={subscribeOpen} onClose={() => setSubscribeOpen(false)} />

      <MobileMenuDrawer
        open={menuOpen}
        cartCount={cartCount}
        ordersCount={orders.length}
        onClose={() => setMenuOpen(false)}
        onScrollToStory={scrollToStory}
        onGoShop={goShop}
        onOpenCart={() => setCartOpen(true)}
        onOpenOrders={() => setOrdersOpen(true)}
        onOpenSubscribe={() => setSubscribeOpen(true)}
      />

      {/* Subtle Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[60] flex items-center gap-2.5 px-5 py-3 rounded-full bg-[#F8EEE6] text-[#1e0708] text-sm font-semibold shadow-2xl border border-[#D28A6A]/40 whitespace-nowrap"
        >
          <Check className="w-4 h-4 text-[#631112]" aria-hidden="true" />
          <span>{toast}</span>
        </div>
      )}
    </>
  );
}
