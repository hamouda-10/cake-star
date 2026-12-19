export function formatEgp(amount: number): string {
  const rounded = Math.round(amount);
  return `${rounded.toLocaleString('ar-EG')} ج.م`;
}

export function isValidEgyptianPhone(raw: string): boolean {
  const cleaned = raw.replace(/\s|-/g, '');
  return /^01[0125][0-9]{8}$/.test(cleaned);
}

export function formatCardNumber(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
}

export function formatCardExpiry(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

export function generateOrderId(): string {
  const n = Math.floor(1000 + Math.random() * 9000);
  return `RB-${n}`;
}

export function generateFawryCode(): string {
  const mid = Math.floor(100000 + Math.random() * 899999);
  return `9924${mid}`;
}

export function makeCartKey(productId: string, variantId: string, giftNote?: string): string {
  const note = (giftNote || '').trim();
  return `${productId}::${variantId}::${note}`;
}
