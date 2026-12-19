interface FooterProps {
  onGoHome: () => void;
  onGoShop: () => void;
  onOpenOrders: () => void;
  onOpenSubscribe: () => void;
  onOpenChat: () => void;
}

export function Footer({
  onGoHome,
  onGoShop,
  onOpenOrders,
  onOpenSubscribe,
  onOpenChat,
}: FooterProps) {
  return (
    <footer className="relative z-[5] bg-[#120304] text-[#F8EEE6] border-t border-[#F8EEE6]/10 px-5 sm:px-8 lg:px-14 pt-16 pb-12">
      <div className="max-w-[1280px] mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-[#F8EEE6]/10">
          <div className="md:col-span-5">
            <div className="ruqaa text-4xl sm:text-5xl text-[#F8EEE6]">روبيل</div>
            <p className="text-sm text-[#D28A6A] mt-2">ذوبان الفراولة البطيء · القاهرة، مصر</p>
            <p className="text-sm text-[#F8EEE6]/68 mt-4 leading-relaxed max-w-md">
              دار حلويات متخصصة في إبداعات الفراولة والكريمة المخفوقة. تُحضّر كل قطعة يومياً
              في مطبخنا بالزمالك وتُوصّل مبرّدة إلى باب منزلك.
            </p>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-sm font-semibold text-[#F8EEE6] mb-4">روابط سريعة</h3>
            <ul className="space-y-2.5 text-sm text-[#F8EEE6]/72">
              <li>
                <button type="button" onClick={onGoHome} className="hover:text-[#D28A6A] transition-colors cursor-pointer">
                  قصة الفراولة
                </button>
              </li>
              <li>
                <button type="button" onClick={onGoShop} className="hover:text-[#D28A6A] transition-colors cursor-pointer">
                  المتجر الكامل
                </button>
              </li>
              <li>
                <button type="button" onClick={onOpenOrders} className="hover:text-[#D28A6A] transition-colors cursor-pointer">
                  طلباتي السابقة
                </button>
              </li>
              <li>
                <button type="button" onClick={onOpenSubscribe} className="hover:text-[#D28A6A] transition-colors cursor-pointer">
                  نشرة الإصدارات الموسمية
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <h3 className="text-sm font-semibold text-[#F8EEE6] mb-4">الفرع وخدمة العملاء</h3>
            <p className="text-sm text-[#F8EEE6]/72 leading-relaxed">
              ٢٤ شارع البرازيل، الزمالك، القاهرة
              <br />
              يومياً من ١٠:٠٠ صباحاً حتى ١١:٣٠ مساءً
            </p>
            <p className="text-sm text-[#F8EEE6]/85 mt-3 tabular-nums" dir="ltr">
              +20 100 998 8412
            </p>
            <button
              type="button"
              onClick={onOpenChat}
              className="mt-4 text-sm text-[#D28A6A] border-b border-[#D28A6A]/50 hover:text-[#F8EEE6] hover:border-[#F8EEE6] pb-0.5 transition-colors cursor-pointer"
            >
              تحدث مع فريق المساعدة الفورية
            </button>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 text-xs text-[#F8EEE6]/55">
          <div>
            وسائل الدفع المحلية المعتمدة: ميزة · فيزا · ماستركارد · إنستاباي · فودافون كاش · فوري · الدفع عند الاستلام
          </div>
          <div>© ٢٠٢٦ روبيل للحلويات الفاخرة. جميع الحقوق محفوظة.</div>
        </div>
      </div>
    </footer>
  );
}
