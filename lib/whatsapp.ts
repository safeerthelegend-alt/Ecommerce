import { formatPKR } from '@/lib/catalog';

/**
 * Default WhatsApp Business number (international format, no '+' or spaces).
 * Override via NEXT_PUBLIC_WHATSAPP_BUSINESS_NUMBER in your .env / .env.local file,
 * or update this single fallback constant to change the store receiving number everywhere.
 */
export const DEFAULT_WHATSAPP_BUSINESS_NUMBER = '923032218882';
export const STORE_WHATSAPP_DISPLAY = '+92 303 2218882';
export const STORE_CONTACT_EMAIL = 'safeerthelegend@gmail.com';

export interface WhatsAppOrderItem {
  id: string;
  name: string;
  price: number;
  size: string;
  color: string;
  qty: number;
}

export interface WhatsAppOrderPayload {
  orderId: string;
  orderDate: string;
  customer: {
    name: string;
    phone: string;
    email: string;
  };
  delivery: {
    address: string;
    city: string;
    postalCode: string;
  };
  items: WhatsAppOrderItem[];
  summary: {
    subtotal: number;
    discountAmount: number;
    promoCode?: string | null;
    shipping: number;
    tax: number;
    total: number;
  };
  paymentMethod: string;
  notes?: string;
  siteOrigin?: string;
}

/**
 * Normalizes a phone number into clean international digits for https://wa.me/<number>.
 * Automatically converts 11-digit local Pakistani mobile numbers (03XXXXXXXXX -> 923XXXXXXXXX).
 */
export function normalizeWhatsAppNumber(raw: string): string {
  const digits = raw.replace(/[^\d]/g, '');
  if (/^03\d{9}$/.test(digits)) {
    return `92${digits.slice(1)}`;
  }
  return digits;
}

/**
 * Returns the configured WhatsApp Business phone number digits.
 */
export function getWhatsAppBusinessNumber(): string {
  const configured =
    process.env.NEXT_PUBLIC_WHATSAPP_BUSINESS_NUMBER || DEFAULT_WHATSAPP_BUSINESS_NUMBER;
  return normalizeWhatsAppNumber(configured);
}

export function isValidWhatsAppNumber(digits: string): boolean {
  return /^\d{7,15}$/.test(digits);
}

/**
 * Generates a unique order identifier prefixed with SV-.
 */
export function generateOrderId(): string {
  const randomDigits = Math.floor(100000 + Math.random() * 900000);
  return `SV-${randomDigits}`;
}

/**
 * Formats the complete customer + order payload into a clean, readable WhatsApp message.
 * Never includes sensitive payment credentials (card numbers, CVVs, passwords).
 */
export function formatWhatsAppOrderMessage(payload: WhatsAppOrderPayload): string {
  const { orderId, orderDate, customer, delivery, items, summary, paymentMethod, notes, siteOrigin } =
    payload;

  const cleanOrigin =
    siteOrigin && /^https?:\/\//i.test(siteOrigin) ? siteOrigin.replace(/\/+$/, '') : '';

  const itemBlocks = items.map((item, idx) => {
    const lineTotal = item.price * item.qty;
    const lines = [
      `${idx + 1}. *${item.name}*`,
      `   Size: ${item.size} | Color: ${item.color}`,
      `   Quantity: ${item.qty}`,
      `   Unit Price: ${formatPKR(item.price)}`,
      `   Total: ${formatPKR(lineTotal)}`,
    ];
    if (cleanOrigin) {
      lines.push(`   Product Link: ${cleanOrigin}/product/${encodeURIComponent(item.id)}`);
    }
    return lines.join('\n');
  });

  const discountLabel = summary.promoCode ? `Discount (${summary.promoCode})` : 'Discount';
  const discountValue =
    summary.discountAmount > 0 ? `-${formatPKR(summary.discountAmount)}` : formatPKR(0);
  const deliveryValue =
    summary.shipping === 0 ? 'Complimentary (PKR 0)' : formatPKR(summary.shipping);
  const taxValue = summary.tax > 0 ? formatPKR(summary.tax) : `${formatPKR(0)} (Included)`;
  const cleanNotes = notes?.trim() ? notes.trim() : 'None';

  return [
    '🛒 *NEW CUSTOMER ORDER — SÉVRE*',
    '',
    '📦 *ORDER INFORMATION*',
    `Order ID: #${orderId}`,
    `Date: ${orderDate}`,
    '',
    '👤 *CUSTOMER INFORMATION*',
    `Name: ${customer.name}`,
    `Phone: ${customer.phone}`,
    `Email: ${customer.email || 'Not provided'}`,
    '',
    '📍 *DELIVERY ADDRESS*',
    `Address: ${delivery.address}`,
    `City: ${delivery.city}`,
    `Postal Code: ${delivery.postalCode}`,
    '',
    '🛍️ *ORDER ITEMS*',
    ...itemBlocks,
    '',
    '💰 *PAYMENT SUMMARY*',
    `Subtotal: ${formatPKR(summary.subtotal)}`,
    `${discountLabel}: ${discountValue}`,
    `Delivery: ${deliveryValue}`,
    `Tax: ${taxValue}`,
    '',
    `*GRAND TOTAL: ${formatPKR(summary.total)}*`,
    '',
    `💳 *Payment Method:* ${paymentMethod}`,
    '',
    `📝 *Customer Notes:* ${cleanNotes}`,
    '',
    'Thank you for your order!',
  ].join('\n');
}

/**
 * Builds an encoded https://wa.me/ URL compatible with WhatsApp Mobile App & WhatsApp Web.
 */
export function buildWhatsAppUrl(phoneDigits: string, message: string): string {
  const cleanPhone = normalizeWhatsAppNumber(phoneDigits);
  if (!isValidWhatsAppNumber(cleanPhone)) {
    throw new Error('WhatsApp business number is missing or invalid.');
  }
  const trimmedMessage = message.trim();
  if (!trimmedMessage) {
    throw new Error('Order message cannot be empty.');
  }
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(trimmedMessage)}`;
}
