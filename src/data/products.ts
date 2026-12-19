import { GovernorateOption, PaymentMethodOption, Product, WalletProviderId } from '../types/store';

export const FREE_SHIPPING_THRESHOLD_EGP = 1000;
export const PROMO_CODE_VALID = 'RUBELLE10';
export const PROMO_DISCOUNT_RATE = 0.1;

export const PRODUCTS: Product[] = [
  {
    id: 'shortcake-signature',
    slug: 'shortcake-signature',
    name: 'شورت كيك الفراولة الملكي',
    category: 'cakes',
    categoryLabel: 'كيك وتورت',
    tagline: 'الإسفنج الذهبي مع كريمة مخفوقة وكوليس الياقوت الدافئ',
    description:
      'تحفتنا الأيقونية بثلاث طبقات من الكيك الإسفنجي الهشّ، تتوسطها كريمة فرنسية مخفوقة طازجة وشرائح فراولة ناضجة مقطوفة في نفس اليوم، وتُسكب فوقها طبقة سخية من كوليس الفراولة الياقوتي بطيء الذوبان.',
    image: '/src/assets/images/shortcake_signature_1797692392511.jpg',
    featuredNote: 'الأكثر طلباً',
    ingredients: [
      'فراولة بلدي طازجة مختارة يدوياً',
      'كريمة خفق فرنسية طبيعية ٣٥٪',
      'دقيق ياباني ناعم وزبدة طبيعية',
      'كوليس فراولة مركّز بفانيليا مدغشقر',
      'سكر قصب خام غير مكرر',
    ],
    allergens: 'يحتوي على الغلوتين، البيض، ومنتجات الألبان.',
    storageNote: 'يُحفظ مبرّداً في درجة ٤° مئوية ويُستهلك خلال ٤٨ ساعة.',
    prepTime: 'يُحضّر طازجاً صباح كل يوم',
    defaultVariantId: 'medium',
    variants: [
      { id: 'slice', label: 'قطعة واحدة', servings: 'فرد واحد', priceEgp: 140 },
      { id: 'medium', label: 'قالب وسط (١٨ سم)', servings: '٦ – ٨ أشخاص', priceEgp: 650 },
      { id: 'large', label: 'قالب عائلي (٢٤ سم)', servings: '١٢ – ١٤ شخصاً', priceEgp: 1150 },
    ],
  },
  {
    id: 'strawberry-tart',
    slug: 'strawberry-tart',
    name: 'تارت الفراولة بالكريمة المخفوقة',
    category: 'cakes',
    categoryLabel: 'كيك وتورت',
    tagline: 'عجينة سابليه ذهبية هشة وكريمة ديبلومات بالفانيليا',
    description:
      'قاعدة سابليه بالزبدة الفاخرة مخبوزة حتى اللون الذهبي المقرمش، مملوءة بكريمة الديبلومات المخملية، ومزينة بحلقات متناغمة من الفراولة الطازجة اللامعة ولمسة خفيفة من صوص التوت الأحمر.',
    image: '/src/assets/images/strawberry_tart_1797692396588.jpg',
    featuredNote: 'تحضير يومي',
    ingredients: [
      'عجينة سابليه بالزبدة الفرنسية',
      'كريمة ديبلومات بالفانيليا الطبيعية',
      'شرائح فراولة طازجة لامعة',
      'جليز توت أحمر طبيعي خفيف',
    ],
    allergens: 'يحتوي على الغلوتين، البيض، اللوز، ومنتجات الألبان.',
    storageNote: 'يُحفظ في الثلاجة ويُفضّل تقديمه خلال ٢٤ – ٣٦ ساعة للحفاظ على قرمشة العجينة.',
    prepTime: 'يُجهّز خلال ٣ ساعات في القاهرة الكبرى',
    defaultVariantId: 'medium',
    variants: [
      { id: 'medium', label: 'تارت وسط (٢٠ سم)', servings: '٦ أشخاص', priceEgp: 480 },
      { id: 'large', label: 'تارت كبير (٢٦ سم)', servings: '١٠ – ١٢ شخصاً', priceEgp: 820 },
    ],
  },
  {
    id: 'coulis-parfait',
    slug: 'coulis-parfait',
    name: 'كوب ميلت الفراولة وكوليس الياقوت',
    category: 'cups',
    categoryLabel: 'أكواب وفيرين',
    tagline: 'طبقات كريمة مخفوقة، كوليس فراولة دافئ وفتات ذهبي',
    description:
      'تجربة روبيل المركّزة في كوب فاخر جاهز للتذوق الفوري: تموّجات الكريمة المخفوقة البيضاء تمتزج مع كوليس الفراولة الياقوتي العميق، وطبقة مقرمشة من فتات الكيك الذهبي وحبة فراولة طازجة.',
    image: '/src/assets/images/coulis_parfait_1797692391436.jpg',
    ingredients: [
      'كوليس فراولة مطهو على نار هادئة',
      'كريمة فانيليا مخفوقة',
      'فتات بسكويت الزبدة المحمّص',
      'فراولة طازجة كاملة',
    ],
    allergens: 'يحتوي على الغلوتين، البيض، ومنتجات الألبان.',
    storageNote: 'يُحفظ بارداً ويُؤكل مباشرةً أو بعد تركه ٥ دقائق خارج الثلاجة.',
    prepTime: 'جاهز للتوصيل الفوري',
    defaultVariantId: 'single',
    variants: [
      { id: 'single', label: 'كوب فردي', servings: 'شخص واحد', priceEgp: 220 },
      { id: 'duo', label: 'ثنائي التذوق (كوبان)', servings: 'شخصان', priceEgp: 410 },
      { id: 'pack4', label: 'مجموعة السهرة (٤ أكواب)', servings: '٤ أشخاص', priceEgp: 790 },
    ],
  },
  {
    id: 'strawberry-millefeuille',
    slug: 'strawberry-millefeuille',
    name: 'ميل فاي الفراولة والفانيليا',
    category: 'cakes',
    categoryLabel: 'كيك وتورت',
    tagline: 'رقائق بف باستري مكرملة بين طبقات كريمة وفراولة',
    description:
      'ثلاث طبقات رقيقة ومكرملة من عجينة البف باستري الهشّة، تُفصل بينها كريمة الفانيليا الطبيعية الغنية بأنصاف الفراولة الطازجة، مع خيوط لامعة من كوليس الياقوت المركز.',
    image: '/src/assets/images/strawberry_millefeuille_1797692393153.jpg',
    ingredients: [
      'عجينة ميل فاي مكرملة بالزبدة',
      'كريمة باتيسيير ببذور الفانيليا',
      'أنصاف فراولة ناضجة',
      'رشة سكر بودرة واختزال فراولة',
    ],
    allergens: 'يحتوي على الغلوتين، البيض، ومنتجات الألبان.',
    storageNote: 'يُستحسن تناوله في نفس يوم الاستلام لأعلى درجات القرمشة.',
    prepTime: 'يُجمّع قبل التوصيل مباشرةً',
    defaultVariantId: 'whole',
    variants: [
      { id: 'pair', label: 'قطعتان فاخرتان', servings: 'شخصان', priceEgp: 195 },
      { id: 'whole', label: 'قالب ميل فاي كامل', servings: '٤ – ٦ أشخاص', priceEgp: 390 },
    ],
  },
  {
    id: 'berry-cheesecake',
    slug: 'berry-cheesecake',
    name: 'تشيز كيك روبيل بالفراولة',
    category: 'cakes',
    categoryLabel: 'كيك وتورت',
    tagline: 'تشيز كيك مخبوز مخملي بغطاء لامع من كوليس التوت والفراولة',
    description:
      'قوام كريمي كثيف وناعم مخبوز ببطء فوق طبقة بسكويت زبدة متماسكة، ومتوّج بطبقة مرآوية كثيفة من كوليس الفراولة والتوت الأحمر مع ثمار طازجة ولمسة نعناع.',
    image: '/src/assets/images/berry_cheesecake_1797692393457.jpg',
    featuredNote: 'إصدار خاص',
    ingredients: [
      'جبن كريمي فاخر وكريمة حامضة',
      'طبقة بسكويت دايجستف بالزبدة الذائبة',
      'مرآة كوليس الفراولة والتوت البري',
      'أوراق نعناع طازجة',
    ],
    allergens: 'يحتوي على الغلوتين، البيض، ومنتجات الألبان.',
    storageNote: 'يُحفظ مبرّداً ويُستهلك خلال ٧٢ ساعة.',
    prepTime: 'يُحضّر يومياً بكميات محدودة',
    defaultVariantId: 'medium',
    variants: [
      { id: 'slice', label: 'قطعة واحدة', servings: 'فرد واحد', priceEgp: 150 },
      { id: 'medium', label: 'قالب وسط (١٨ سم)', servings: '٦ – ٨ أشخاص', priceEgp: 540 },
      { id: 'large', label: 'قالب كبير (٢٤ سم)', servings: '١٢ شخصاً', priceEgp: 960 },
    ],
  },
  {
    id: 'tasting-box',
    slug: 'tasting-box',
    name: 'بوكس تذوق روبيل الفاخر',
    category: 'boxes',
    categoryLabel: 'بوكسات هدايا',
    tagline: 'علبة هدايا مخملية تجمع ٦ من أرقى إبداعات الفراولة والكريمة',
    description:
      'مصمم للإهداء والاجتماعات الخاصة: صندوق فاخر بلون العنابي الداكن وإطار ذهبي وردي يضم ميني شورت كيك، تارتليت الفراولة، مكعب تشيز كيك، ميني ميل فاي، شو كروكانت، وكوب كوليس فيرين.',
    image: '/src/assets/images/tasting_box_1797692395494.jpg',
    featuredNote: 'مثالي للإهداء',
    ingredients: [
      'ميني شورت كيك الفراولة الملكي',
      'تارتليت الفراولة بالكريمة',
      'مكعب تشيز كيك التوت',
      'ميني ميل فاي فانيليا',
      'شو كراميل بالكريمة',
      'فيرين كوليس الياقوت',
    ],
    allergens: 'يحتوي على الغلوتين، البيض، المكسرات، ومنتجات الألبان.',
    storageNote: 'يصل داخل عبوة حرارية مبرّدة مع بطاقة إهداء مجانية.',
    prepTime: 'متاح للتوصيل في نفس اليوم',
    defaultVariantId: 'box6',
    variants: [
      { id: 'box6', label: 'بوكس ٦ قطع', servings: '٢ – ٤ أشخاص', priceEgp: 890 },
      { id: 'box12', label: 'بوكس ضيافة ١٢ قطعة', servings: '٦ – ٨ أشخاص', priceEgp: 1650 },
    ],
  },
];

export const PAYMENT_METHODS: PaymentMethodOption[] = [
  {
    id: 'card',
    title: 'بطاقة بنكية (فيزا / ماستركارد / ميزة)',
    subtitle: 'دفع فوري آمن بالجنيه المصري مع إمكانية التقسيط للطلبات فوق ٥٠٠ ج.م',
    extraFeeEgp: 0,
    badge: 'الأسرع',
  },
  {
    id: 'instapay',
    title: 'إنستاباي (InstaPay)',
    subtitle: 'تحويل لحظي مباشر لحساب @rubelle.eg دون أي رسوم إضافية',
    extraFeeEgp: 0,
    badge: 'بدون رسوم',
  },
  {
    id: 'wallet',
    title: 'المحافظ الإلكترونية المصرية',
    subtitle: 'فودافون كاش · أورنج كاش · اتصالات كاش · WE Pay',
    extraFeeEgp: 0,
  },
  {
    id: 'fawry',
    title: 'فوري (Fawry Pay)',
    subtitle: 'احصل على كود دفع فوري صالح لمدة ٢٤ ساعة في أقرب منفذ',
    extraFeeEgp: 0,
  },
  {
    id: 'cod',
    title: 'الدفع عند الاستلام (كاش)',
    subtitle: 'ادفع نقداً لمندوب التوصيل المبرّد عند استلام طلبك',
    extraFeeEgp: 20,
  },
];

export const WALLET_PROVIDERS: { id: WalletProviderId; name: string; color: string }[] = [
  { id: 'vodafone', name: 'فودافون كاش', color: '#E60000' },
  { id: 'orange', name: 'أورنج كاش', color: '#FF7900' },
  { id: 'etisalat', name: 'اتصالات كاش', color: '#78BE20' },
  { id: 'we', name: 'WE Pay', color: '#5C2D91' },
];

export const GOVERNORATES: GovernorateOption[] = [
  { id: 'cairo', name: 'القاهرة', shippingFeeEgp: 60, eta: 'خلال ٣ – ٥ ساعات اليوم' },
  { id: 'giza', name: 'الجيزة', shippingFeeEgp: 60, eta: 'خلال ٣ – ٥ ساعات اليوم' },
  { id: 'alex', name: 'الإسكندرية', shippingFeeEgp: 85, eta: 'توصيل مبرّد في اليوم التالي' },
  { id: 'qalyubia', name: 'القليوبية', shippingFeeEgp: 75, eta: 'خلال ٢٤ ساعة' },
  { id: 'dakahlia', name: 'الدقهلية (المنصورة)', shippingFeeEgp: 95, eta: 'خلال ٢٤ ساعة' },
  { id: 'sharqia', name: 'الشرقية', shippingFeeEgp: 95, eta: 'خلال ٢٤ ساعة' },
  { id: 'gharbia', name: 'الغربية (طنطا)', shippingFeeEgp: 95, eta: 'خلال ٢٤ ساعة' },
  { id: 'portsaid', name: 'بورسعيد', shippingFeeEgp: 100, eta: 'خلال ٢٤ – ٣٦ ساعة' },
  { id: 'ismailia', name: 'الإسماعيلية', shippingFeeEgp: 100, eta: 'خلال ٢٤ – ٣٦ ساعة' },
  { id: 'suez', name: 'السويس', shippingFeeEgp: 100, eta: 'خلال ٢٤ – ٣٦ ساعة' },
  { id: 'redsea', name: 'البحر الأحمر (الغردقة)', shippingFeeEgp: 120, eta: 'خلال ٤٨ ساعة' },
];

export const DELIVERY_SLOTS = [
  'اليوم: ٢:٠٠ ظهراً – ٥:٠٠ مساءً',
  'اليوم: ٥:٠٠ مساءً – ٨:٠٠ مساءً',
  'اليوم: ٨:٠٠ مساءً – ١١:٠٠ مساءً',
  'غداً صباحاً: ١١:٠٠ صباحاً – ٢:٠٠ ظهراً',
];

export const CONCIERGE_FAQS: { id: string; question: string; answer: string }[] = [
  {
    id: 'payments',
    question: 'ما هي طرق الدفع المصرية المتاحة؟',
    answer:
      'نقبل جميع طرق الدفع المحلية بالجنيه المصري: بطاقات فيزا وماستركارد وميزة (مع خيار التقسيط للطلبات فوق ٥٠٠ ج.م)، التحويل اللحظي عبر إنستاباي (@rubelle.eg)، المحافظ الإلكترونية (فودافون كاش، أورنج كاش، اتصالات كاش، WE Pay)، كود فوري باي، وكذلك الدفع نقداً عند الاستلام (+٢٠ ج.م رسوم خدمة).',
  },
  {
    id: 'delivery',
    question: 'ما هي مناطق ومواعيد التوصيل المبرّد؟',
    answer:
      'نوصل بسيارات مبرّدة داخل القاهرة الكبرى والجيزة خلال ٣ إلى ٥ ساعات من تأكيد الطلب، وإلى الإسكندرية والدلتا ومدن القناة خلال ٢٤ ساعة. الشحن مجاني تماماً لأي طلب يتجاوز ١٬٠٠٠ ج.م.',
  },
  {
    id: 'care',
    question: 'كيف أحافظ على قوام الشورت كيك والكوليس؟',
    answer:
      'يُحفظ الكيك مبرّداً عند ٤ درجات مئوية. للحصول على قوام الكريمة المخملي الكامل وانسابية كوليس الفراولة، يُفضّل إخراجه من الثلاجة قبل التقديم بـ ١٠ دقائق فقط.',
  },
  {
    id: 'promo',
    question: 'هل يوجد كود خصم لأول طلب؟',
    answer:
      'نعم، يمكنك استخدام الكود RUBELLE10 داخل سلة التسوق للحصول على خصم ١٠٪ على إجمالي المنتجات فوراً.',
  },
  {
    id: 'events',
    question: 'هل تجهزون كيك المناسبات الخاصة؟',
    answer:
      'بالتأكيد! يمكننا إضافة بطاقة إهداء مكتوبة بخط الرقعة مع أي طلب مجاناً. وللطلبات الكبيرة أو حفلات الزفاف يرجى التواصل على الرقم 01009988412 أو زيارة فرعنا في الزمالك.',
  },
];
