import { useEffect, useState } from 'react';
import {
  Banknote,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  Receipt,
  ShieldCheck,
  Smartphone,
  Wallet,
  X,
} from 'lucide-react';
import {
  DELIVERY_SLOTS,
  FREE_SHIPPING_THRESHOLD_EGP,
  GOVERNORATES,
  PAYMENT_METHODS,
  PROMO_CODE_VALID,
  PROMO_DISCOUNT_RATE,
  WALLET_PROVIDERS,
} from '../data/products';
import {
  CartItem,
  CustomerDetails,
  Order,
  PaymentMethodId,
  WalletProviderId,
} from '../types/store';
import {
  formatCardExpiry,
  formatCardNumber,
  formatEgp,
  generateFawryCode,
  generateOrderId,
  isValidEgyptianPhone,
} from '../utils/format';

interface CheckoutModalProps {
  open: boolean;
  items: CartItem[];
  promoCode: string;
  selectedGovId: string;
  onChangeGov: (govId: string) => void;
  onClose: () => void;
  onOrderPlaced: (order: Order) => void;
}

const INSTAPAY_HANDLE = '@rubelle.eg';

export function CheckoutModal({
  open,
  items,
  promoCode,
  selectedGovId,
  onChangeGov,
  onClose,
  onOrderPlaced,
}: CheckoutModalProps) {
  const [step, setStep] = useState<'shipping' | 'payment' | 'confirmed'>('shipping');
  const [error, setError] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);

  const [customer, setCustomer] = useState<CustomerDetails>({
    fullName: '',
    phone: '',
    email: '',
    governorateId: selectedGovId,
    area: '',
    address: '',
    landmark: '',
    deliverySlot: DELIVERY_SLOTS[0],
  });

  const [method, setMethod] = useState<PaymentMethodId>('card');
  const [cardNumber, setCardNumber] = useState('');
  const [cardHolder, setCardHolder] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [installments, setInstallments] = useState(false);

  const [instapayRef, setInstapayRef] = useState('');
  const [walletProvider, setWalletProvider] = useState<WalletProviderId>('vodafone');
  const [walletPhone, setWalletPhone] = useState('');
  const [fawryCode, setFawryCode] = useState('');

  useEffect(() => {
    if (open) {
      setCustomer((prev) => ({ ...prev, governorateId: selectedGovId }));
      setError('');
      if (step === 'confirmed' && items.length > 0) {
        setStep('shipping');
        setPlacedOrder(null);
      }
      if (!fawryCode) setFawryCode(generateFawryCode());
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, selectedGovId]);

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
  const gov = GOVERNORATES.find((g) => g.id === customer.governorateId) ?? GOVERNORATES[0];
  const freeShipping = afterDiscount >= FREE_SHIPPING_THRESHOLD_EGP;
  const shippingFee = freeShipping ? 0 : gov.shippingFeeEgp;
  const methodMeta = PAYMENT_METHODS.find((m) => m.id === method) ?? PAYMENT_METHODS[0];
  const paymentFee = methodMeta.extraFeeEgp;
  const grandTotal = afterDiscount + shippingFee + paymentFee;

  const copyText = (key: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(null), 1800);
  };

  const handleShippingNext = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (customer.fullName.trim().length < 3) {
      setError('يرجى إدخال الاسم الكامل للمستلم.');
      return;
    }
    if (!isValidEgyptianPhone(customer.phone)) {
      setError('يرجى إدخال رقم موبايل مصري صحيح (مثال: 01012345678).');
      return;
    }
    if (customer.area.trim().length < 2 || customer.address.trim().length < 5) {
      setError('يرجى إدخال المنطقة والعنوان التفصيلي لضمان دقة التوصيل المبرّد.');
      return;
    }
    onChangeGov(customer.governorateId);
    if (!walletPhone) setWalletPhone(customer.phone);
    setStep('payment');
  };

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const rawCardDigits = cardNumber.replace(/\D/g, '');
    if (method === 'card') {
      if (rawCardDigits.length < 15) {
        setError('يرجى إدخال رقم بطاقة صحيح مكوّن من ١٦ رقماً.');
        return;
      }
      if (cardHolder.trim().length < 3) {
        setError('يرجى إدخال الاسم المطبوع على البطاقة.');
        return;
      }
      if (!/^\d{2}\/\d{2}$/.test(cardExpiry)) {
        setError('يرجى إدخال تاريخ الانتهاء بصيغة MM/YY.');
        return;
      }
      if (cardCvv.replace(/\D/g, '').length < 3) {
        setError('يرجى إدخال رمز الأمان CVV.');
        return;
      }
    }

    if (method === 'instapay' && instapayRef.trim().length < 4) {
      setError('يرجى إدخال رقم المرجع بعد إجراء التحويل عبر إنستاباي (أو اكتب آخر ٤ أرقام من حسابك).');
      return;
    }

    if (method === 'wallet' && !isValidEgyptianPhone(walletPhone)) {
      setError('يرجى إدخال رقم المحفظة الإلكترونية الصحيح.');
      return;
    }

    const order: Order = {
      id: generateOrderId(),
      createdAt: new Date().toISOString(),
      status: method === 'fawry' || method === 'instapay' ? 'pending_payment' : 'confirmed',
      items: [...items],
      subtotalEgp: subtotal,
      discountEgp: discount,
      promoCode: promoCode || undefined,
      shippingFeeEgp: shippingFee,
      paymentFeeEgp: paymentFee,
      totalEgp: grandTotal,
      customer: { ...customer },
      governorateName: gov.name,
      deliveryEta: gov.eta,
      payment: {
        method,
        cardLast4: method === 'card' ? rawCardDigits.slice(-4) : undefined,
        cardHolder: method === 'card' ? cardHolder.trim() : undefined,
        installments: method === 'card' ? installments : undefined,
        instapayRef: method === 'instapay' ? instapayRef.trim() : undefined,
        walletProvider: method === 'wallet' ? walletProvider : undefined,
        walletPhone: method === 'wallet' ? walletPhone.trim() : undefined,
        fawryCode: method === 'fawry' ? fawryCode : undefined,
      },
    };

    setPlacedOrder(order);
    setStep('confirmed');
    onOrderPlaced(order);
  };

  const renderMethodIcon = (id: PaymentMethodId) => {
    switch (id) {
      case 'card':
        return <CreditCard className="w-5 h-5" aria-hidden="true" />;
      case 'instapay':
        return <Smartphone className="w-5 h-5" aria-hidden="true" />;
      case 'wallet':
        return <Wallet className="w-5 h-5" aria-hidden="true" />;
      case 'fawry':
        return <Receipt className="w-5 h-5" aria-hidden="true" />;
      case 'cod':
        return <Banknote className="w-5 h-5" aria-hidden="true" />;
    }
  };

  const resetAndClose = () => {
    setStep('shipping');
    setError('');
    setPlacedOrder(null);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="إتمام الطلب والدفع"
      onClick={resetAndClose}
      data-scroll-lock="true"
    >
      <div
        className="w-full max-w-4xl max-h-[92vh] overflow-y-auto bg-[#1b0607] border border-[#F8EEE6]/16 rounded-2xl text-[#F8EEE6] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        data-scroll-lock="true"
      >
        {/* Top Bar */}
        <div className="px-6 sm:px-8 py-5 border-b border-[#F8EEE6]/12 flex items-center justify-between gap-4 sticky top-0 bg-[#1b0607]/95 backdrop-blur-md z-10">
          <div>
            <h2 className="ruqaa text-3xl text-[#F8EEE6]">
              {step === 'confirmed' ? 'تم استلام طلبك بنجاح' : 'إتمام الطلب'}
            </h2>
            {step !== 'confirmed' && (
              <div className="flex items-center gap-3 text-xs text-[#F8EEE6]/60 mt-1">
                <span className={step === 'shipping' ? 'text-[#D28A6A] font-semibold' : ''}>
                  ١. بيانات التوصيل
                </span>
                <span aria-hidden="true">/</span>
                <span className={step === 'payment' ? 'text-[#D28A6A] font-semibold' : ''}>
                  ٢. الدفع المحلي (ج.م)
                </span>
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            aria-label="إغلاق نافذة إتمام الطلب"
            className="w-9 h-9 rounded-full border border-[#F8EEE6]/20 flex items-center justify-center hover:bg-[#F8EEE6] hover:text-[#1e0708] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Confirmed View */}
        {step === 'confirmed' && placedOrder ? (
          <div className="p-6 sm:p-10 text-center max-w-2xl mx-auto">
            <CheckCircle2 className="w-14 h-14 text-[#86efac] mx-auto" aria-hidden="true" />
            <h3 className="ruqaa text-4xl text-[#F8EEE6] mt-4">شكراً لاختيارك روبيل</h3>
            <p className="text-sm text-[#F8EEE6]/78 mt-2 leading-relaxed">
              تم تسجيل طلبك رقم{' '}
              <strong className="text-[#D28A6A] tabular-nums" dir="ltr">
                #{placedOrder.id}
              </strong>{' '}
              وسنتواصل معك هاتفياً لتأكيد موعد التسليم المبرّد ({placedOrder.deliveryEta}).
            </p>

            {/* Special payment instructions for Fawry / InstaPay */}
            {placedOrder.payment.method === 'fawry' && placedOrder.payment.fawryCode && (
              <div className="mt-6 p-5 rounded-xl bg-[#290b0c] border border-[#D28A6A]/45 text-right">
                <div className="text-xs text-[#D28A6A] font-semibold">كود الدفع عبر فوري (صالح ٢٤ ساعة)</div>
                <div className="mt-2 flex items-center justify-between gap-3">
                  <span className="text-2xl font-bold tracking-widest tabular-nums text-[#F8EEE6]" dir="ltr">
                    {placedOrder.payment.fawryCode}
                  </span>
                  <button
                    type="button"
                    onClick={() => copyText('fawry-confirm', placedOrder.payment.fawryCode!)}
                    className="h-9 px-3.5 rounded-lg border border-[#F8EEE6]/25 text-xs flex items-center gap-1.5 hover:bg-[#F8EEE6] hover:text-[#1e0708] transition-colors cursor-pointer"
                  >
                    {copiedKey === 'fawry-confirm' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedKey === 'fawry-confirm' ? 'تم النسخ' : 'نسخ الكود'}</span>
                  </button>
                </div>
              </div>
            )}

            <div className="mt-6 p-5 rounded-xl bg-[#240809] border border-[#F8EEE6]/12 text-right space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-[#F8EEE6]/65">المستلم</span>
                <span>{placedOrder.customer.fullName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#F8EEE6]/65">العنوان</span>
                <span className="text-left max-w-[65%]">
                  {placedOrder.governorateName} — {placedOrder.customer.area}، {placedOrder.customer.address}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#F8EEE6]/65">موعد التوصيل</span>
                <span>{placedOrder.customer.deliverySlot}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#F8EEE6]/65">طريقة الدفع</span>
                <span>
                  {PAYMENT_METHODS.find((m) => m.id === placedOrder.payment.method)?.title}
                </span>
              </div>
              <div className="flex justify-between pt-3 border-t border-[#F8EEE6]/10 text-base font-bold">
                <span>الإجمالي النهائي</span>
                <span className="tabular-nums">{formatEgp(placedOrder.totalEgp)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={resetAndClose}
              className="mt-8 pill-btn-solid h-12 px-8 text-sm"
            >
              العودة إلى المتجر
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Main Form Column */}
            <div className="lg:col-span-7 p-6 sm:p-8">
              {error && (
                <div className="mb-5 p-3.5 rounded-xl bg-[#4c0e0f]/75 border border-[#f87171]/50 text-xs sm:text-sm text-[#fecaca]">
                  {error}
                </div>
              )}

              {step === 'shipping' ? (
                <form onSubmit={handleShippingNext} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="chk-name" className="block text-xs text-[#F8EEE6]/80 mb-1.5">
                        الاسم الكامل *
                      </label>
                      <input
                        id="chk-name"
                        type="text"
                        value={customer.fullName}
                        onChange={(e) => setCustomer((p) => ({ ...p, fullName: e.target.value }))}
                        placeholder="أحمد محمد السيد"
                        className="w-full h-11 px-4 rounded-xl bg-[#26090a] border border-[#F8EEE6]/16 text-sm text-[#F8EEE6] placeholder:text-[#F8EEE6]/35 focus:outline-none focus:border-[#D28A6A]"
                      />
                    </div>
                    <div>
                      <label htmlFor="chk-phone" className="block text-xs text-[#F8EEE6]/80 mb-1.5">
                        رقم الموبايل المصري *
                      </label>
                      <input
                        id="chk-phone"
                        type="tel"
                        dir="ltr"
                        value={customer.phone}
                        onChange={(e) => setCustomer((p) => ({ ...p, phone: e.target.value }))}
                        placeholder="01012345678"
                        className="w-full h-11 px-4 rounded-xl bg-[#26090a] border border-[#F8EEE6]/16 text-sm text-right text-[#F8EEE6] placeholder:text-[#F8EEE6]/35 focus:outline-none focus:border-[#D28A6A] tabular-nums"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="chk-gov" className="block text-xs text-[#F8EEE6]/80 mb-1.5">
                        المحافظة *
                      </label>
                      <select
                        id="chk-gov"
                        value={customer.governorateId}
                        onChange={(e) =>
                          setCustomer((p) => ({ ...p, governorateId: e.target.value }))
                        }
                        className="w-full h-11 px-3.5 rounded-xl bg-[#26090a] border border-[#F8EEE6]/16 text-sm text-[#F8EEE6] focus:outline-none focus:border-[#D28A6A] cursor-pointer"
                      >
                        {GOVERNORATES.map((g) => (
                          <option key={g.id} value={g.id}>
                            {g.name} — {g.eta}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="chk-area" className="block text-xs text-[#F8EEE6]/80 mb-1.5">
                        المنطقة / الحي *
                      </label>
                      <input
                        id="chk-area"
                        type="text"
                        value={customer.area}
                        onChange={(e) => setCustomer((p) => ({ ...p, area: e.target.value }))}
                        placeholder="الزمالك / التجمع الخامس / المعادي..."
                        className="w-full h-11 px-4 rounded-xl bg-[#26090a] border border-[#F8EEE6]/16 text-sm text-[#F8EEE6] placeholder:text-[#F8EEE6]/35 focus:outline-none focus:border-[#D28A6A]"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="chk-address" className="block text-xs text-[#F8EEE6]/80 mb-1.5">
                      العنوان التفصيلي (الشارع، رقم العمارة، الدور، الشقة) *
                    </label>
                    <input
                      id="chk-address"
                      type="text"
                      value={customer.address}
                      onChange={(e) => setCustomer((p) => ({ ...p, address: e.target.value }))}
                      placeholder="٢٤ شارع البرازيل، عمارة ٤، الدور ٣، شقة ٧"
                      className="w-full h-11 px-4 rounded-xl bg-[#26090a] border border-[#F8EEE6]/16 text-sm text-[#F8EEE6] placeholder:text-[#F8EEE6]/35 focus:outline-none focus:border-[#D28A6A]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="chk-landmark" className="block text-xs text-[#F8EEE6]/80 mb-1.5">
                        علامة مميزة (اختياري)
                      </label>
                      <input
                        id="chk-landmark"
                        type="text"
                        value={customer.landmark}
                        onChange={(e) => setCustomer((p) => ({ ...p, landmark: e.target.value }))}
                        placeholder="بجوار صيدلية..."
                        className="w-full h-11 px-4 rounded-xl bg-[#26090a] border border-[#F8EEE6]/16 text-sm text-[#F8EEE6] placeholder:text-[#F8EEE6]/35 focus:outline-none focus:border-[#D28A6A]"
                      />
                    </div>
                    <div>
                      <label htmlFor="chk-slot" className="block text-xs text-[#F8EEE6]/80 mb-1.5">
                        فترة التوصيل المفضّلة
                      </label>
                      <select
                        id="chk-slot"
                        value={customer.deliverySlot}
                        onChange={(e) =>
                          setCustomer((p) => ({ ...p, deliverySlot: e.target.value }))
                        }
                        className="w-full h-11 px-3.5 rounded-xl bg-[#26090a] border border-[#F8EEE6]/16 text-sm text-[#F8EEE6] focus:outline-none focus:border-[#D28A6A] cursor-pointer"
                      >
                        {DELIVERY_SLOTS.map((slot) => (
                          <option key={slot} value={slot}>
                            {slot}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <button type="submit" className="w-full pill-btn-solid h-12 mt-2 text-sm">
                    المتابعة إلى اختيار طريقة الدفع
                  </button>
                </form>
              ) : (
                <form onSubmit={handlePlaceOrder} className="space-y-4">
                  <div className="space-y-2.5">
                    {PAYMENT_METHODS.map((pm) => {
                      const active = method === pm.id;
                      return (
                        <div
                          key={pm.id}
                          className={`rounded-xl border transition-colors ${
                            active
                              ? 'bg-[#2a0c0d] border-[#D28A6A]'
                              : 'bg-[#230809] border-[#F8EEE6]/14 hover:border-[#F8EEE6]/30'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              setMethod(pm.id);
                              setError('');
                            }}
                            className="w-full p-4 text-right flex items-center justify-between gap-3 cursor-pointer"
                          >
                            <div className="flex items-center gap-3">
                              <span
                                className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                                  active ? 'bg-[#D28A6A] text-[#1e0708]' : 'bg-[#F8EEE6]/8 text-[#F8EEE6]/80'
                                }`}
                              >
                                {renderMethodIcon(pm.id)}
                              </span>
                              <div>
                                <div className="text-sm font-semibold text-[#F8EEE6] flex items-center gap-2 flex-wrap">
                                  <span>{pm.title}</span>
                                  {pm.badge && (
                                    <span className="text-[11px] text-[#D28A6A] font-normal">
                                      · {pm.badge}
                                    </span>
                                  )}
                                </div>
                                <div className="text-xs text-[#F8EEE6]/65 mt-0.5">{pm.subtitle}</div>
                              </div>
                            </div>

                            <div className="text-xs font-medium text-[#F8EEE6]/70 shrink-0 tabular-nums">
                              {pm.extraFeeEgp > 0 ? `+${formatEgp(pm.extraFeeEgp)}` : 'مجاني'}
                            </div>
                          </button>

                          {/* Dynamic payment method details */}
                          {active && pm.id === 'card' && (
                            <div className="px-4 pb-4 pt-1 space-y-3 border-t border-[#F8EEE6]/10">
                              <input
                                type="text"
                                inputMode="numeric"
                                dir="ltr"
                                value={cardNumber}
                                onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                                placeholder="5078 0300 0000 0000"
                                className="w-full h-10 px-3.5 rounded-lg bg-[#1b0607] border border-[#F8EEE6]/16 text-sm text-right text-[#F8EEE6] tabular-nums focus:outline-none focus:border-[#D28A6A]"
                              />
                              <input
                                type="text"
                                value={cardHolder}
                                onChange={(e) => setCardHolder(e.target.value)}
                                placeholder="الاسم كما يظهر على البطاقة"
                                className="w-full h-10 px-3.5 rounded-lg bg-[#1b0607] border border-[#F8EEE6]/16 text-sm text-[#F8EEE6] focus:outline-none focus:border-[#D28A6A]"
                              />
                              <div className="grid grid-cols-2 gap-3">
                                <input
                                  type="text"
                                  inputMode="numeric"
                                  dir="ltr"
                                  value={cardExpiry}
                                  onChange={(e) => setCardExpiry(formatCardExpiry(e.target.value))}
                                  placeholder="MM/YY"
                                  className="w-full h-10 px-3.5 rounded-lg bg-[#1b0607] border border-[#F8EEE6]/16 text-sm text-right text-[#F8EEE6] tabular-nums focus:outline-none focus:border-[#D28A6A]"
                                />
                                <input
                                  type="text"
                                  inputMode="numeric"
                                  dir="ltr"
                                  maxLength={4}
                                  value={cardCvv}
                                  onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, ''))}
                                  placeholder="CVV"
                                  className="w-full h-10 px-3.5 rounded-lg bg-[#1b0607] border border-[#F8EEE6]/16 text-sm text-right text-[#F8EEE6] tabular-nums focus:outline-none focus:border-[#D28A6A]"
                                />
                              </div>
                              {grandTotal >= 500 && (
                                <label className="flex items-center gap-2 text-xs text-[#F8EEE6]/80 cursor-pointer pt-1">
                                  <input
                                    type="checkbox"
                                    checked={installments}
                                    onChange={(e) => setInstallments(e.target.checked)}
                                    className="accent-[#D28A6A]"
                                  />
                                  <span className="tabular-nums">
                                    تفعيل التقسيط الشهري (٣ دفعات × {formatEgp(Math.ceil(grandTotal / 3))}) عبر البنوك المصرية المشاركة
                                  </span>
                                </label>
                              )}
                            </div>
                          )}

                          {active && pm.id === 'instapay' && (
                            <div className="px-4 pb-4 pt-2 space-y-3 border-t border-[#F8EEE6]/10 text-xs">
                              <div className="p-3 rounded-lg bg-[#1b0607] flex items-center justify-between gap-3">
                                <div>
                                  <div className="text-[#F8EEE6]/60">عنوان الدفع (InstaPay IPA)</div>
                                  <div className="text-sm font-bold text-[#D28A6A] mt-0.5" dir="ltr">
                                    {INSTAPAY_HANDLE}
                                  </div>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => copyText('ipa', INSTAPAY_HANDLE)}
                                  className="h-8 px-3 rounded-lg border border-[#F8EEE6]/25 flex items-center gap-1.5 hover:bg-[#F8EEE6] hover:text-[#1e0708] transition-colors cursor-pointer"
                                >
                                  {copiedKey === 'ipa' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                                  <span>{copiedKey === 'ipa' ? 'نُسخ' : 'نسخ'}</span>
                                </button>
                              </div>
                              <p className="text-[#F8EEE6]/70">
                                حوّل مبلغ <strong className="tabular-nums">{formatEgp(grandTotal)}</strong> إلى الحساب أعلاه، ثم أدخل رقم مرجع العملية للتأكيد السريع.
                              </p>
                              <input
                                type="text"
                                value={instapayRef}
                                onChange={(e) => setInstapayRef(e.target.value)}
                                placeholder="رقم المرجع أو آخر ٤ أرقام من حسابك المرسل"
                                className="w-full h-10 px-3.5 rounded-lg bg-[#1b0607] border border-[#F8EEE6]/16 text-sm text-[#F8EEE6] focus:outline-none focus:border-[#D28A6A]"
                              />
                            </div>
                          )}

                          {active && pm.id === 'wallet' && (
                            <div className="px-4 pb-4 pt-2 space-y-3 border-t border-[#F8EEE6]/10">
                              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                                {WALLET_PROVIDERS.map((wp) => {
                                  const sel = walletProvider === wp.id;
                                  return (
                                    <button
                                      key={wp.id}
                                      type="button"
                                      onClick={() => setWalletProvider(wp.id)}
                                      className={`h-9 px-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                                        sel
                                          ? 'bg-[#F8EEE6] text-[#1e0708] border-[#F8EEE6]'
                                          : 'bg-[#1b0607] text-[#F8EEE6]/80 border-[#F8EEE6]/14 hover:border-[#D28A6A]'
                                      }`}
                                    >
                                      {wp.name}
                                    </button>
                                  );
                                })}
                              </div>
                              <input
                                type="tel"
                                dir="ltr"
                                value={walletPhone}
                                onChange={(e) => setWalletPhone(e.target.value)}
                                placeholder="01012345678"
                                className="w-full h-10 px-3.5 rounded-lg bg-[#1b0607] border border-[#F8EEE6]/16 text-sm text-right text-[#F8EEE6] tabular-nums focus:outline-none focus:border-[#D28A6A]"
                              />
                              <p className="text-[11px] text-[#F8EEE6]/65">
                                ستصلك رسالة تأكيد فورية على رقم المحفظة لإتمام خصم{' '}
                                <span className="tabular-nums">{formatEgp(grandTotal)}</span>.
                              </p>
                            </div>
                          )}

                          {active && pm.id === 'fawry' && (
                            <div className="px-4 pb-4 pt-2 space-y-2 border-t border-[#F8EEE6]/10 text-xs">
                              <div className="p-3 rounded-lg bg-[#1b0607] flex items-center justify-between gap-3">
                                <div>
                                  <div className="text-[#F8EEE6]/60">كود الدفع الفوري (سيتم حفظه مع طلبك)</div>
                                  <div className="text-lg font-bold tracking-widest text-[#D28A6A] mt-0.5 tabular-nums" dir="ltr">
                                    {fawryCode}
                                  </div>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => copyText('fawry', fawryCode)}
                                  className="h-8 px-3 rounded-lg border border-[#F8EEE6]/25 flex items-center gap-1.5 hover:bg-[#F8EEE6] hover:text-[#1e0708] transition-colors cursor-pointer"
                                >
                                  {copiedKey === 'fawry' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                                  <span>{copiedKey === 'fawry' ? 'نُسخ' : 'نسخ'}</span>
                                </button>
                              </div>
                              <p className="text-[#F8EEE6]/68">
                                صالح للدفع في أي ماكينة فوري أو تطبيق myFawry لمدة ٢٤ ساعة.
                              </p>
                            </div>
                          )}

                          {active && pm.id === 'cod' && (
                            <div className="px-4 pb-4 pt-2 border-t border-[#F8EEE6]/10 text-xs text-[#F8EEE6]/78 leading-relaxed">
                              المبلغ المطلوب نقداً عند الاستلام:{' '}
                              <strong className="text-[#F8EEE6] tabular-nums">{formatEgp(grandTotal)}</strong>{' '}
                              (يشمل ٢٠ ج.م رسوم تحصيل عند الاستلام). يُرجى توفير المبلغ أو إخبار المندوب مسبقاً لتسهيل التسليم.
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <div className="flex items-center gap-2 text-xs text-[#F8EEE6]/60 pt-1">
                    <ShieldCheck className="w-4 h-4 text-[#D28A6A] shrink-0" aria-hidden="true" />
                    <span>جميع المعاملات مشفّرة بالكامل ومخصصة للدفع التجريبي السلس بالجنيه المصري.</span>
                  </div>

                  <div className="flex flex-col-reverse sm:flex-row gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setError('');
                        setStep('shipping');
                      }}
                      className="pill-btn h-12 px-6 text-sm"
                    >
                      تعديل العنوان
                    </button>
                    <button
                      type="submit"
                      className="pill-btn-solid flex-1 h-12 px-6 text-sm tabular-nums"
                    >
                      تأكيد الطلب — {formatEgp(grandTotal)}
                    </button>
                  </div>
                </form>
              )}
            </div>

            {/* Order Summary Column */}
            <aside className="lg:col-span-5 p-6 sm:p-8 bg-[#150405] border-t lg:border-t-0 lg:border-r border-[#F8EEE6]/12">
              <h3 className="ruqaa text-2xl text-[#F8EEE6] mb-4">ملخص الطلب</h3>
              <div className="space-y-3 max-h-60 overflow-y-auto pl-1">
                {items.map((item) => (
                  <div key={item.key} className="flex items-center gap-3 text-xs">
                    <img
                      src={item.image}
                      alt={item.name}
                      referrerPolicy="no-referrer"
                      className="w-12 h-12 rounded-lg object-cover shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-[#F8EEE6] truncate">{item.name}</div>
                      <div className="text-[#F8EEE6]/60 tabular-nums">
                        {item.variantLabel} × {item.quantity}
                      </div>
                    </div>
                    <div className="font-semibold text-[#F8EEE6] tabular-nums whitespace-nowrap">
                      {formatEgp(item.unitPriceEgp * item.quantity)}
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-5 pt-4 border-t border-[#F8EEE6]/10 space-y-2.5 text-sm">
                <div className="flex justify-between text-[#F8EEE6]/72">
                  <span>المجموع الفرعي</span>
                  <span className="tabular-nums">{formatEgp(subtotal)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-[#86efac]">
                    <span>خصم ({promoCode})</span>
                    <span className="tabular-nums">− {formatEgp(discount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-[#F8EEE6]/72">
                  <span>التوصيل المبرّد ({gov.name})</span>
                  <span className="tabular-nums">{freeShipping ? 'مجاني' : formatEgp(shippingFee)}</span>
                </div>
                {paymentFee > 0 && (
                  <div className="flex justify-between text-[#F8EEE6]/72">
                    <span>رسوم الدفع عند الاستلام</span>
                    <span className="tabular-nums">{formatEgp(paymentFee)}</span>
                  </div>
                )}
                <div className="flex justify-between text-base font-bold text-[#F8EEE6] pt-3 border-t border-[#F8EEE6]/12">
                  <span>الإجمالي المستحق</span>
                  <span className="tabular-nums text-[#D28A6A]">{formatEgp(grandTotal)}</span>
                </div>
              </div>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
