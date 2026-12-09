import {
  FEATURED_CAPSULES,
  MEN_CATEGORIES,
  PRODUCTS,
  WOMEN_CATEGORIES,
  formatPKR,
} from '@/lib/catalog';
import { STORE_CONTACT_EMAIL, STORE_WHATSAPP_DISPLAY } from '@/lib/whatsapp';

export const CHATBOT_STORAGE_VERSION = '2.0.0';
export const MAX_HISTORY_MESSAGES = 40;

export const CHATBOT_STORAGE_KEYS = {
  KNOWLEDGE_BASE: 'chatbot_knowledge_base',
  PRODUCTS: 'chatbot_products',
  CATEGORIES: 'chatbot_categories',
  FAQS: 'chatbot_faqs',
  POLICIES: 'chatbot_policies',
  CONVERSATION_HISTORY: 'chatbot_conversation_history',
  SETTINGS: 'chatbot_settings',
  LAST_UPDATED: 'chatbot_last_updated',
} as const;

export interface StoredProductRecord {
  id: string;
  sku: string;
  name: string;
  gender: 'women' | 'men';
  category: string;
  price: number;
  priceFormatted: string;
  originalPrice: number | null;
  originalPriceFormatted: string | null;
  badge: string | null;
  trending: boolean;
  bestseller: boolean;
  rating: number;
  reviewsCount: number;
  inStock: boolean;
  availabilityLabel: string;
  sizes: string[];
  colors: string[];
  description: string;
  details: string[];
  url: string;
}

export interface StoredCategoryRecord {
  id: string;
  name: string;
  gender: 'women' | 'men';
  productCount: number;
  url: string;
}

export interface StoredFaqRecord {
  id: string;
  question: string;
  keywords: string[];
  answer: string;
  followUps: string[];
}

export interface StoredPolicies {
  storeName: string;
  tagline: string;
  currency: string;
  freeShippingThreshold: number;
  standardShippingFee: number;
  deliveryTimeframeMajorCities: string;
  deliveryTimeframeNationwide: string;
  paymentMethods: string[];
  discountCodes: Array<{
    code: string;
    discountPercent: number;
    description: string;
  }>;
  returnWindowDays: number;
  returnPolicySummary: string;
  refundTimeline: string;
  orderingSteps: string[];
  supportEmail: string;
  supportWhatsApp: string;
}

export interface StoredKnowledgeBase {
  version: string;
  signature: string;
  lastUpdated: string;
  products: StoredProductRecord[];
  categories: StoredCategoryRecord[];
  capsules: Array<{ title: string; subtitle: string; href: string }>;
  faqs: StoredFaqRecord[];
  policies: StoredPolicies;
}

export interface StoredSettings {
  version: string;
  signature: string;
  maxHistoryMessages: number;
  lastSyncedAt: string;
}

export interface ChatHistoryMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  productIds?: string[];
  followUps?: string[];
  timestamp: string;
}

export const INITIAL_WELCOME_MESSAGE: ChatHistoryMessage = {
  id: 'welcome',
  role: 'assistant',
  text: 'Welcome to SÉVRE Atelier. Ask me about any garment, prices, stock availability, budget filters (e.g. "under 30000"), discount codes, delivery charges, or return policies.',
  followUps: [
    'What products do you have?',
    'Show me products under 35000',
    'Do you have any discounts?',
  ],
  timestamp: '2026-01-01T00:00:00.000Z',
};

const SERVER_HISTORY_SNAPSHOT: ChatHistoryMessage[] = [INITIAL_WELCOME_MESSAGE];
const historyListeners = new Set<() => void>();
let cachedHistory: ChatHistoryMessage[] | null = null;
let lastSyncedSignature: string | null = null;
let messageSeq = 1;

export function generateChatMessageId(prefix: string): string {
  messageSeq += 1;
  return `${prefix}-${Date.now()}-${messageSeq}`;
}

function computeCatalogSignature(): string {
  const productSig = PRODUCTS.map(
    (p) => `${p.id}:${p.price}:${p.originalPrice ?? 0}:${p.sizes.length}:${p.colors.length}:${p.badge ?? ''}`
  ).join('|');
  const categorySig = `${WOMEN_CATEGORIES.join(',')}|${MEN_CATEGORIES.join(',')}`;
  const supportSig = `${STORE_CONTACT_EMAIL}|${STORE_WHATSAPP_DISPLAY}`;
  return `${CHATBOT_STORAGE_VERSION}::${PRODUCTS.length}::${productSig}::${categorySig}::${supportSig}`;
}

function buildProductsFromCatalog(): StoredProductRecord[] {
  const seen = new Set<string>();
  const list: StoredProductRecord[] = [];

  for (const p of PRODUCTS) {
    if (seen.has(p.id)) continue;
    seen.add(p.id);
    list.push({
      id: p.id,
      sku: p.sku,
      name: p.name,
      gender: p.gender,
      category: p.category,
      price: p.price,
      priceFormatted: formatPKR(p.price),
      originalPrice: p.originalPrice,
      originalPriceFormatted: p.originalPrice ? formatPKR(p.originalPrice) : null,
      badge: p.badge,
      trending: p.trending,
      bestseller: p.bestseller,
      rating: p.rating,
      reviewsCount: p.reviewsCount,
      inStock: true,
      availabilityLabel: 'In Stock',
      sizes: [...p.sizes],
      colors: p.colors.map((c) => c.name),
      description: p.description,
      details: [...p.details],
      url: `/product/${p.id}`,
    });
  }

  return list;
}

function buildCategoriesFromCatalog(products: StoredProductRecord[]): StoredCategoryRecord[] {
  const list: StoredCategoryRecord[] = [];
  const seen = new Set<string>();

  for (const cat of WOMEN_CATEGORIES) {
    if (cat === 'All') continue;
    const id = `women:${cat.toLowerCase()}`;
    if (seen.has(id)) continue;
    seen.add(id);
    list.push({
      id,
      name: cat,
      gender: 'women',
      productCount: products.filter((p) => p.gender === 'women' && p.category === cat).length,
      url: `/women?category=${encodeURIComponent(cat)}`,
    });
  }

  for (const cat of MEN_CATEGORIES) {
    if (cat === 'All') continue;
    const id = `men:${cat.toLowerCase()}`;
    if (seen.has(id)) continue;
    seen.add(id);
    list.push({
      id,
      name: cat,
      gender: 'men',
      productCount: products.filter((p) => p.gender === 'men' && p.category === cat).length,
      url: `/men?category=${encodeURIComponent(cat)}`,
    });
  }

  return list;
}

function buildPoliciesFromStore(): StoredPolicies {
  return {
    storeName: 'SÉVRE Atelier',
    tagline:
      'Contemporary menswear and womenswear house dedicated to architectural tailoring and enduring natural fabrics.',
    currency: 'PKR',
    freeShippingThreshold: 25000,
    standardShippingFee: 1500,
    deliveryTimeframeMajorCities: '2–4 business days (Lahore, Karachi, Islamabad)',
    deliveryTimeframeNationwide: '4–6 business days nationwide',
    paymentMethods: ['Credit or Debit Card (VISA / Mastercard)', 'Apple Pay (Express)', 'Cash on Delivery (Pay at Door)'],
    discountCodes: [
      {
        code: 'ATELIER30',
        discountPercent: 30,
        description: '30% Atelier Archive privilege applied in Shopping Bag.',
      },
      {
        code: 'WELCOME10',
        discountPercent: 10,
        description: '10% Private List welcome privilege applied in Shopping Bag.',
      },
    ],
    returnWindowDays: 30,
    returnPolicySummary:
      'Complimentary 30-day returns and size exchanges on unworn garments with original tags and garment packaging intact.',
    refundTimeline:
      'Refunds are processed within 5–7 business days of inspection to your original payment method (or bank transfer/store credit for Cash on Delivery).',
    orderingSteps: [
      'Select your preferred size and color on any garment page and tap Add to Bag (or Buy Now).',
      'Open your Shopping Bag (/bag) to review quantities or apply a privilege code (ATELIER30 or WELCOME10).',
      'Proceed to Checkout (/checkout), fill in shipping details and payment method, and tap Place Order to send your itemized order directly via WhatsApp.',
    ],
    supportEmail: STORE_CONTACT_EMAIL,
    supportWhatsApp: STORE_WHATSAPP_DISPLAY,
  };
}

function buildFaqsFromStore(policies: StoredPolicies): StoredFaqRecord[] {
  return [
    {
      id: 'faq-delivery',
      question: 'What are your delivery charges and delivery timeframe?',
      keywords: ['delivery', 'shipping', 'charges', 'fee', 'courier', 'days', 'time', 'long'],
      answer: `Express shipping is complimentary on orders of ${formatPKR(
        policies.freeShippingThreshold
      )} or more (after discounts). Orders below ${formatPKR(
        policies.freeShippingThreshold
      )} carry a flat ${formatPKR(policies.standardShippingFee)} shipping charge. Delivery takes ${
        policies.deliveryTimeframeMajorCities
      } and ${policies.deliveryTimeframeNationwide}.`,
      followUps: ['What payment methods do you accept?', 'Do you have any discounts?'],
    },
    {
      id: 'faq-returns',
      question: 'What is your return and refund policy?',
      keywords: ['return', 'refund', 'exchange', 'replace', 'money back', 'policy'],
      answer: `${policies.returnPolicySummary} ${policies.refundTimeline}`,
      followUps: ['How can I contact support?', 'How can I place an order?'],
    },
    {
      id: 'faq-payments',
      question: 'What payment methods do you accept?',
      keywords: ['payment', 'pay', 'card', 'visa', 'mastercard', 'apple pay', 'cod', 'cash'],
      answer: `We accept ${policies.paymentMethods.join(
        ', '
      )}. Once you submit checkout, your itemized order is prepared for direct confirmation via WhatsApp (${
        policies.supportWhatsApp
      }).`,
      followUps: ['How can I place an order?', 'What are your delivery charges?'],
    },
    {
      id: 'faq-discounts',
      question: 'Do you have any active discounts or coupon codes?',
      keywords: ['discount', 'coupon', 'promo', 'code', 'sale', 'offer', 'privilege', 'deal'],
      answer: `Yes — apply ATELIER30 in your Shopping Bag for 30% off, or WELCOME10 for 10% off. Select sale garments also carry direct markdowns up to 19% off.`,
      followUps: ['Show me sale garments', 'Show products under 45000'],
    },
    {
      id: 'faq-order',
      question: 'How can I place an order?',
      keywords: ['order', 'buy', 'purchase', 'checkout', 'how to'],
      answer: policies.orderingSteps.join(' '),
      followUps: ['What payment methods do you accept?', 'Check my shopping bag'],
    },
    {
      id: 'faq-support',
      question: 'How can I contact customer support?',
      keywords: ['contact', 'support', 'help', 'email', 'whatsapp', 'phone', 'concierge'],
      answer: `You can reach SÉVRE Client Concierge directly via WhatsApp at ${policies.supportWhatsApp} or by email at ${policies.supportEmail}.`,
      followUps: ['How can I place an order?', 'Tell me about your return policy'],
    },
  ];
}

function safeReadJson<T>(key: string, validate: (val: unknown) => val is T): T | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    return validate(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function safeWriteJson(key: string, value: unknown): boolean {
  if (typeof window === 'undefined') return false;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    // Attempt storage cleanup by trimming conversation history on quota pressure
    try {
      const existingHistory = safeReadJson<ChatHistoryMessage[]>(
        CHATBOT_STORAGE_KEYS.CONVERSATION_HISTORY,
        Array.isArray as (val: unknown) => val is ChatHistoryMessage[]
      );
      if (existingHistory && existingHistory.length > 10) {
        window.localStorage.setItem(
          CHATBOT_STORAGE_KEYS.CONVERSATION_HISTORY,
          JSON.stringify(existingHistory.slice(-10))
        );
      }
      window.localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  }
}

function buildFreshKnowledgeBase(): StoredKnowledgeBase {
  const products = buildProductsFromCatalog();
  const categories = buildCategoriesFromCatalog(products);
  const policies = buildPoliciesFromStore();
  const faqs = buildFaqsFromStore(policies);
  const signature = computeCatalogSignature();
  const nowIso = new Date().toISOString();

  return {
    version: CHATBOT_STORAGE_VERSION,
    signature,
    lastUpdated: nowIso,
    products,
    categories,
    capsules: FEATURED_CAPSULES.map((c) => ({
      title: c.title,
      subtitle: c.subtitle,
      href: c.href,
    })),
    faqs,
    policies,
  };
}

/**
 * Synchronizes website data into centralized localStorage keys whenever
 * catalog, categories, policies, or version signature changes.
 */
export function syncChatbotKnowledgeBase(forceRefresh = false): StoredKnowledgeBase {
  const signature = computeCatalogSignature();

  if (typeof window === 'undefined') {
    return buildFreshKnowledgeBase();
  }

  if (!forceRefresh && lastSyncedSignature === signature) {
    const existing = safeReadJson<StoredKnowledgeBase>(
      CHATBOT_STORAGE_KEYS.KNOWLEDGE_BASE,
      (v): v is StoredKnowledgeBase =>
        Boolean(v) &&
        typeof v === 'object' &&
        (v as StoredKnowledgeBase).signature === signature &&
        Array.isArray((v as StoredKnowledgeBase).products)
    );
    if (existing) return existing;
  }

  const storedSettings = safeReadJson<StoredSettings>(
    CHATBOT_STORAGE_KEYS.SETTINGS,
    (v): v is StoredSettings =>
      Boolean(v) && typeof v === 'object' && typeof (v as StoredSettings).signature === 'string'
  );

  const storedKb = safeReadJson<StoredKnowledgeBase>(
    CHATBOT_STORAGE_KEYS.KNOWLEDGE_BASE,
    (v): v is StoredKnowledgeBase =>
      Boolean(v) &&
      typeof v === 'object' &&
      Array.isArray((v as StoredKnowledgeBase).products) &&
      Array.isArray((v as StoredKnowledgeBase).faqs) &&
      Boolean((v as StoredKnowledgeBase).policies)
  );

  if (
    !forceRefresh &&
    storedSettings?.version === CHATBOT_STORAGE_VERSION &&
    storedSettings.signature === signature &&
    storedKb?.signature === signature
  ) {
    lastSyncedSignature = signature;
    return storedKb;
  }

  const freshKb = buildFreshKnowledgeBase();
  const settings: StoredSettings = {
    version: CHATBOT_STORAGE_VERSION,
    signature: freshKb.signature,
    maxHistoryMessages: MAX_HISTORY_MESSAGES,
    lastSyncedAt: freshKb.lastUpdated,
  };

  safeWriteJson(CHATBOT_STORAGE_KEYS.PRODUCTS, freshKb.products);
  safeWriteJson(CHATBOT_STORAGE_KEYS.CATEGORIES, freshKb.categories);
  safeWriteJson(CHATBOT_STORAGE_KEYS.FAQS, freshKb.faqs);
  safeWriteJson(CHATBOT_STORAGE_KEYS.POLICIES, freshKb.policies);
  safeWriteJson(CHATBOT_STORAGE_KEYS.KNOWLEDGE_BASE, freshKb);
  safeWriteJson(CHATBOT_STORAGE_KEYS.SETTINGS, settings);
  safeWriteJson(CHATBOT_STORAGE_KEYS.LAST_UPDATED, freshKb.lastUpdated);

  lastSyncedSignature = signature;
  return freshKb;
}

export function refreshChatbotKnowledgeBase(): StoredKnowledgeBase {
  return syncChatbotKnowledgeBase(true);
}

export function getChatbotKnowledgeBase(): StoredKnowledgeBase {
  return syncChatbotKnowledgeBase(false);
}

function isValidHistoryList(val: unknown): val is ChatHistoryMessage[] {
  if (!Array.isArray(val)) return false;
  return val.every(
    (item) =>
      Boolean(item) &&
      typeof item === 'object' &&
      typeof (item as ChatHistoryMessage).id === 'string' &&
      ((item as ChatHistoryMessage).role === 'user' ||
        (item as ChatHistoryMessage).role === 'assistant') &&
      typeof (item as ChatHistoryMessage).text === 'string'
  );
}

function sanitizeAndDedupeHistory(list: ChatHistoryMessage[]): ChatHistoryMessage[] {
  const seen = new Set<string>();
  const cleaned: ChatHistoryMessage[] = [];

  for (const item of list) {
    if (!item.id || seen.has(item.id)) continue;
    seen.add(item.id);
    cleaned.push({
      id: item.id,
      role: item.role,
      text: item.text,
      productIds: Array.isArray(item.productIds)
        ? Array.from(new Set(item.productIds)).slice(0, 4)
        : undefined,
      followUps: Array.isArray(item.followUps)
        ? Array.from(new Set(item.followUps)).slice(0, 3)
        : undefined,
      timestamp: typeof item.timestamp === 'string' ? item.timestamp : new Date().toISOString(),
    });
  }

  if (cleaned.length === 0) return [INITIAL_WELCOME_MESSAGE];
  return cleaned.slice(-MAX_HISTORY_MESSAGES);
}

export function readConversationHistory(): ChatHistoryMessage[] {
  if (typeof window === 'undefined') return SERVER_HISTORY_SNAPSHOT;
  syncChatbotKnowledgeBase(false);

  if (cachedHistory) return cachedHistory;

  const stored = safeReadJson<ChatHistoryMessage[]>(
    CHATBOT_STORAGE_KEYS.CONVERSATION_HISTORY,
    isValidHistoryList
  );

  if (!stored || stored.length === 0) {
    cachedHistory = [INITIAL_WELCOME_MESSAGE];
    safeWriteJson(CHATBOT_STORAGE_KEYS.CONVERSATION_HISTORY, cachedHistory);
    return cachedHistory;
  }

  cachedHistory = sanitizeAndDedupeHistory(stored);
  return cachedHistory;
}

export function saveConversationHistory(nextMessages: ChatHistoryMessage[]): ChatHistoryMessage[] {
  const sanitized = sanitizeAndDedupeHistory(nextMessages);
  cachedHistory = sanitized;
  safeWriteJson(CHATBOT_STORAGE_KEYS.CONVERSATION_HISTORY, sanitized);
  historyListeners.forEach((listener) => listener());
  return sanitized;
}

export function subscribeConversationHistory(listener: () => void): () => void {
  historyListeners.add(listener);
  return () => {
    historyListeners.delete(listener);
  };
}

export function getServerHistorySnapshot(): ChatHistoryMessage[] {
  return SERVER_HISTORY_SNAPSHOT;
}
