import { ShoppingBag } from 'lucide-react';

interface ScrollStoryChromeProps {
  cartCount: number;
  ordersCount: number;
  onGoHome: () => void;
  onGoShop: () => void;
  onOpenCart: () => void;
  onOpenOrders: () => void;
  onOpenSubscribe: () => void;
  onOpenMenu: () => void;
  onOpenChat: () => void;
}

export function ScrollStoryChrome({
  cartCount,
  ordersCount,
  onGoHome,
  onGoShop,
  onOpenCart,
  onOpenOrders,
  onOpenSubscribe,
  onOpenMenu,
  onOpenChat,
}: ScrollStoryChromeProps) {
  return (
    <>
      {/* 1. Fixed Header Nav */}
      <header className="nav" aria-label="التنقل الرئيسي">
        <a
          href="#top"
          className="nav-brand"
          data-rv=""
          onClick={(e) => {
            e.preventDefault();
            onGoHome();
          }}
        >
          <span className="nav-wordmark ruqaa">روبيل</span>
          <span className="nav-tagline">— ذوبان الفراولة البطيء</span>
        </a>

        <div className="nav-actions" data-rv="">
          <button type="button" className="nav-text-link" onClick={onGoShop}>
            المتجر
          </button>
          <button type="button" className="nav-text-link tabular-nums" onClick={onOpenOrders}>
            طلباتي{ordersCount > 0 ? ` (${ordersCount})` : ''}
          </button>
          <button
            type="button"
            className="nav-cart-btn tabular-nums"
            onClick={onOpenCart}
            aria-label={`سلة التسوق، عدد المنتجات ${cartCount}`}
          >
            <ShoppingBag className="w-4 h-4 stroke-[1.9]" aria-hidden="true" />
            <span>السلة{cartCount > 0 ? ` (${cartCount})` : ''}</span>
          </button>
          <button type="button" className="pill-btn nav-sub-btn" onClick={onOpenSubscribe}>
            اشترك
          </button>
          <button
            type="button"
            className="burger-btn"
            onClick={onOpenMenu}
            aria-label="فتح القائمة"
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </header>

      {/* 2. Fixed Left Section Rail */}
      <aside className="rail" aria-hidden="true">
        <span className="rail-label">الفصل ١</span>
        <div className="rail-track">
          <div className="rail-fill" />
        </div>
      </aside>

      {/* 3. Fixed Plus (bottom left) */}
      <svg className="plus" viewBox="0 0 26 26" fill="none" aria-hidden="true">
        <path d="M13 1v24M1 13h24" stroke="currentColor" strokeWidth="2" />
      </svg>

      {/* 4. Fixed Chat Concierge Button (bottom right) */}
      <button
        type="button"
        className="chat"
        onClick={onOpenChat}
        aria-label="خدمة العملاء والمساعدة الفورية"
      >
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <path
            d="M16 5C9.4 5 4.5 9.2 4.5 14.6c0 3.1 1.6 5.8 4.1 7.6l-.9 4.6 5-2.6c1 .2 2.1.3 3.3.3 6.6 0 11.5-4.3 11.5-9.9S22.6 5 16 5z"
            stroke="#fff"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      {/* 5. Fixed Right Side Progress Indicator (visible only during pinned Cake section) */}
      <div className="side-ind" aria-hidden="true">
        <svg className="side-star" viewBox="0 0 12 12" fill="none">
          <path d="M6 0l1.3 4.7L12 6 7.3 7.3 6 12 4.7 7.3 0 6l4.7-1.3z" fill="#F8EEE6" />
        </svg>
      </div>
    </>
  );
}
