export type ProductCategory = 'all' | 'cakes' | 'cups' | 'boxes';

export interface ProductVariant {
  id: string;
  label: string;
  servings: string;
  priceEgp: number;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: Exclude<ProductCategory, 'all'>;
  categoryLabel: string;
  tagline: string;
  description: string;
  image: string;
  featuredNote?: string;
  ingredients: string[];
  allergens: string;
  storageNote: string;
  prepTime: string;
  variants: ProductVariant[];
  defaultVariantId: string;
}

export interface CartItem {
  key: string; // productId::variantId::giftNoteHash
  productId: string;
  variantId: string;
  name: string;
  variantLabel: string;
  unitPriceEgp: number;
  image: string;
  quantity: number;
  giftNote?: string;
}

export type PaymentMethodId = 'card' | 'instapay' | 'wallet' | 'fawry' | 'cod';

export type WalletProviderId = 'vodafone' | 'orange' | 'etisalat' | 'we';

export interface PaymentMethodOption {
  id: PaymentMethodId;
  title: string;
  subtitle: string;
  extraFeeEgp: number;
  badge?: string;
}

export interface GovernorateOption {
  id: string;
  name: string;
  shippingFeeEgp: number;
  eta: string;
}

export interface CustomerDetails {
  fullName: string;
  phone: string;
  email: string;
  governorateId: string;
  area: string;
  address: string;
  landmark: string;
  deliverySlot: string;
}

export interface PaymentDetails {
  method: PaymentMethodId;
  cardLast4?: string;
  cardHolder?: string;
  instapayRef?: string;
  walletProvider?: WalletProviderId;
  walletPhone?: string;
  fawryCode?: string;
  installments?: boolean;
}

export interface Order {
  id: string;
  createdAt: string;
  status: 'pending_payment' | 'confirmed' | 'preparing';
  items: CartItem[];
  subtotalEgp: number;
  discountEgp: number;
  promoCode?: string;
  shippingFeeEgp: number;
  paymentFeeEgp: number;
  totalEgp: number;
  customer: CustomerDetails;
  governorateName: string;
  deliveryEta: string;
  payment: PaymentDetails;
}
