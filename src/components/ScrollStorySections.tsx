interface ScrollStorySectionsProps {
  onScrollToStory: (sTarget: number) => void;
  onGoShop: () => void;
}

export function ScrollStorySections({ onScrollToStory, onGoShop }: ScrollStorySectionsProps) {
  return (
    <>
      {/* 6. Fixed WebGL Video Stage */}
      <canvas id="stage" aria-hidden="true" />

      {/* 7. Four Scroll-Driven Story Sections */}
      <section id="top" className="s-hero" aria-label="الفصل الأول: الفراولة">
        <img className="mini-berry" alt="" aria-hidden="true" />

        <button
          type="button"
          className="hero-arrow hero-arrow-left"
          aria-label="الانتقال إلى الفصل التالي"
          onClick={() => onScrollToStory(1.0)}
        >
          <svg viewBox="0 0 28 20" fill="none" className="w-full h-full">
            <path d="M27 10H2M10 2 2 10l8 8" stroke="currentColor" strokeWidth="2" />
          </svg>
        </button>

        <button
          type="button"
          className="hero-arrow hero-arrow-right"
          aria-label="الانتقال إلى المتجر"
          onClick={onGoShop}
        >
          <svg viewBox="0 0 28 20" fill="none" className="w-full h-full">
            <path d="M1 10h25M18 2l8 8-8 8" stroke="currentColor" strokeWidth="2" />
          </svg>
        </button>

        <div className="hero-copy">
          <div className="story-label" data-rv="">
            الفصل ١ — <strong>الفراولة</strong>
          </div>
          <h1 className="hero-h1 ruqaa">
            <span data-rv="">دَعْهَا</span>
            <span data-rv="">تَنْسَاب</span>
          </h1>
          <p className="hero-desc" data-rv="">
            فراولة ناضجة، تذوب ببطءٍ فاخر
            <br />
            لتتحوّل إلى كوليس مخمليّ يأسر الحواس.
          </p>
          <div className="hero-cta-row" data-rv="">
            <button
              type="button"
              className="pill-btn hero-read-more"
              onClick={() => onScrollToStory(1.0)}
            >
              اكتشف الحكاية
            </button>
            <button type="button" className="hero-shop-link" onClick={onGoShop}>
              تسوّق التشكيلة
            </button>
          </div>
        </div>

        <div className="dots" data-rv="" aria-label="التنقل بين فصول القصة">
          <button
            type="button"
            className="dot active"
            aria-label="الفصل الأول"
            onClick={() => onScrollToStory(0)}
          />
          <button
            type="button"
            className="dot"
            aria-label="الفصل الثاني"
            onClick={() => onScrollToStory(1.0)}
          />
          <button
            type="button"
            className="dot"
            aria-label="الفصل الثالث"
            onClick={() => onScrollToStory(1.68)}
          />
          <button
            type="button"
            className="dot"
            aria-label="الفصل الرابع"
            onClick={() => onScrollToStory(3.1)}
          />
          <button
            type="button"
            className="dot"
            aria-label="المتجر"
            onClick={onGoShop}
          />
        </div>
      </section>

      <section className="s-band" aria-label="قوام الفراولة">
        <div className="band-copy ruqaa rv">
          ياقوتية. مخملية.
          <br />
          فاخرةٌ حدّ
          <br />
          اللا معقول.
        </div>
      </section>

      <section className="s-cream" aria-label="الفصل الثاني: الكريمة">
        <div className="cream-copy">
          <div className="story-label rv">
            الفصل ٢ — <strong>الكريمة</strong>
          </div>
          <h2 className="cream-h2 ruqaa rv d1">الكريمة</h2>
          <p className="cream-desc rv d2">
            كريمة مخفوقة حريرية تلتقي
            <br />
            بكوليس الفراولة الدافئ وإسفنجٍ هش،
            <br />
            في تناغمٍ متقن التفاصيل.
          </p>
        </div>

        <div className="rapture-word ruqaa" aria-hidden="true">
          نَشْوَة
        </div>
      </section>

      <section className="s-cake" aria-label="الفصل الثالث: الشورت كيك">
        <div className="cake-bg">
          <div className="cake-bg2" />
        </div>
      </section>

      {/* 8. Fixed Pinned Overlays for Section 4 */}
      <div className="t3" aria-hidden="true">
        <div className="t3-label">الفصل ٣ —</div>
        <div className="t3-title ruqaa">شورت كيك.</div>
      </div>

      <img className="cta-berry" alt="" aria-hidden="true" />

      <div className="cta-pin">
        <h2 className="ruqaa">تَذَوَّق اللحظة.</h2>
        <div className="cta-pin-actions">
          <button
            type="button"
            className="pill-btn-solid cta-pin-btn"
            onClick={onGoShop}
          >
            تسوّق الشورت كيك
          </button>
        </div>
      </div>
    </>
  );
}
