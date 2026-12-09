import { formatPKR } from '@/lib/catalog';
import {
  ChatHistoryMessage,
  StoredKnowledgeBase,
  StoredProductRecord,
  getChatbotKnowledgeBase,
} from '@/lib/chatbotStorage';
import type { CartItem } from '@/components/StoreProvider';

export interface ChatbotContextInput {
  currentPath: string;
  viewingProductId: string | null;
  cart: CartItem[];
  promoCode: string | null;
  wishlistIds: string[];
  history: ChatHistoryMessage[];
}

export interface ChatbotReply {
  text: string;
  productIds: string[];
  followUps: string[];
}

const NON_CATALOG_CATEGORIES = [
  'electronics',
  'laptop',
  'laptops',
  'phone',
  'phones',
  'mobile',
  'smartphone',
  'tv',
  'television',
  'camera',
  'cameras',
  'appliances',
  'grocery',
  'groceries',
  'furniture',
  'shoes',
  'footwear',
  'sneakers',
  'watches',
  'perfume',
  'cosmetics',
  'makeup',
  'books',
  'toys',
];

const SYNONYM_MAP: Record<string, string[]> = {
  coat: ['overcoat', 'outerwear', 'jacket', 'blazer'],
  overcoat: ['coat', 'outerwear', 'jacket'],
  jacket: ['coat', 'blazer', 'outerwear'],
  blazer: ['jacket', 'tailored', 'suit'],
  dress: ['dresses', 'slip', 'gown', 'silk'],
  shirt: ['shirts', 'overshirt', 'poplin', 'blouse'],
  top: ['tops', 'knit', 'merino'],
  trouser: ['trousers', 'pants', 'slacks'],
  trousers: ['trouser', 'pants', 'slacks'],
  pants: ['trousers', 'jeans'],
  jean: ['jeans', 'denim', 'selvedge'],
  jeans: ['jean', 'denim', 'selvedge'],
  denim: ['jeans', 'selvedge'],
  hoodie: ['hoodies', 'sweatshirt', 'fleece'],
  hoodies: ['hoodie', 'sweatshirt'],
  skirt: ['skirts', 'midi'],
  kurta: ['traditional', 'linen', 'ensemble', 'tunic'],
  traditional: ['kurta', 'ensemble', 'raw silk'],
  scarf: ['accessories', 'cashmere'],
  belt: ['accessories', 'calfskin', 'leather'],
  accessory: ['accessories', 'belt', 'scarf'],
  accessories: ['accessory', 'belt', 'scarf'],
  cheap: ['affordable', 'budget', 'lowest', 'inexpensive'],
  cheapest: ['cheap', 'affordable', 'lowest'],
  affordable: ['cheap', 'budget', 'lowest'],
  discount: ['sale', 'promo', 'coupon', 'offer', 'deal', 'code', 'markdown'],
  coupon: ['promo', 'code', 'discount', 'atelier30', 'welcome10'],
  delivery: ['shipping', 'courier', 'ship', 'dispatch', 'arrive'],
  shipping: ['delivery', 'courier', 'fee', 'charges'],
  return: ['refund', 'exchange', 'replace'],
  refund: ['return', 'exchange', 'money'],
};

function normalizeText(input: string): string {
  return input
    .toLowerCase()
    .replace(/(\d+)\s*k\b/g, (_, num) => String(Number(num) * 1000))
    .replace(/,/g, '')
    .replace(/[^a-z0-9\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function tokenize(normalized: string): string[] {
  return normalized.split(' ').filter(Boolean);
}

function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;

  const dp: number[] = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = i - 1;
    dp[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const temp = dp[j];
      if (a[i - 1] === b[j - 1]) {
        dp[j] = prev;
      } else {
        dp[j] = 1 + Math.min(prev, dp[j], dp[j - 1]);
      }
      prev = temp;
    }
  }
  return dp[b.length];
}

function fuzzyWordMatch(queryWord: string, targetWord: string): boolean {
  if (queryWord === targetWord) return true;
  if (queryWord.length >= 4 && targetWord.includes(queryWord)) return true;
  if (targetWord.length >= 4 && queryWord.includes(targetWord)) return true;
  if (queryWord.length >= 4 && targetWord.length >= 4) {
    const maxEdits = queryWord.length >= 7 ? 2 : 1;
    return levenshtein(queryWord, targetWord) <= maxEdits;
  }
  return false;
}

function expandTokens(tokens: string[]): string[] {
  const expanded = new Set<string>(tokens);
  for (const t of tokens) {
    const syns = SYNONYM_MAP[t];
    if (syns) {
      for (const s of syns) expanded.add(s);
    }
  }
  return Array.from(expanded);
}

function parsePriceIntent(normalized: string): {
  mode: 'under' | 'over' | 'between' | 'cheapest' | 'expensive' | null;
  min?: number;
  max?: number;
} {
  const betweenMatch = normalized.match(/(?:between|from)\s+(\d{3,7})\s+(?:and|to)\s+(\d{3,7})/);
  if (betweenMatch) {
    const a = Number(betweenMatch[1]);
    const b = Number(betweenMatch[2]);
    return { mode: 'between', min: Math.min(a, b), max: Math.max(a, b) };
  }

  const underMatch = normalized.match(
    /(?:under|below|less than|max|within|upto|up to|budget)\s+(?:pkr\s+|rs\s+)?(\d{3,7})/
  );
  if (underMatch) {
    return { mode: 'under', max: Number(underMatch[1]) };
  }

  const overMatch = normalized.match(/(?:over|above|more than|min|at least)\s+(?:pkr\s+|rs\s+)?(\d{3,7})/);
  if (overMatch) {
    return { mode: 'over', min: Number(overMatch[1]) };
  }

  if (/\b(cheap|cheapest|affordable|lowest|budget|inexpensive)\b/.test(normalized)) {
    return { mode: 'cheapest' };
  }

  if (/\b(expensive|luxury|highest|priciest|premium)\b/.test(normalized)) {
    return { mode: 'expensive' };
  }

  return { mode: null };
}

function scoreProduct(
  product: StoredProductRecord,
  rawTokens: string[],
  expandedTokens: string[],
  normalizedQuery: string
): number {
  let score = 0;
  const nameLower = product.name.toLowerCase();
  const categoryLower = product.category.toLowerCase();
  const descLower = product.description.toLowerCase();
  const colorsLower = product.colors.map((c) => c.toLowerCase());
  const sizesLower = product.sizes.map((s) => s.toLowerCase());

  if (nameLower === normalizedQuery || product.id.toLowerCase() === normalizedQuery) {
    return 100;
  }

  if (normalizedQuery.length >= 4 && nameLower.includes(normalizedQuery)) {
    score += 40;
  }

  const nameWords = nameLower.replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(Boolean);
  const descWords = descLower.replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(Boolean);

  for (const qt of rawTokens) {
    if (qt.length < 2) continue;
    if (product.gender === qt || (qt === 'womens' && product.gender === 'women') || (qt === 'mens' && product.gender === 'men')) {
      score += 8;
    }
    if (categoryLower === qt || categoryLower.includes(qt)) {
      score += 12;
    }
    if (colorsLower.some((c) => c === qt || fuzzyWordMatch(qt, c))) {
      score += 10;
    }
    if (sizesLower.includes(qt)) {
      score += 6;
    }
    for (const nw of nameWords) {
      if (nw === qt) score += 16;
      else if (fuzzyWordMatch(qt, nw)) score += 9;
    }
  }

  for (const et of expandedTokens) {
    if (et.length < 3) continue;
    if (categoryLower.includes(et)) score += 6;
    if (nameWords.some((nw) => nw === et || fuzzyWordMatch(et, nw))) score += 6;
    if (descWords.some((dw) => dw === et)) score += 3;
  }

  return score;
}

function findLastContextProductId(
  history: ChatHistoryMessage[],
  viewingProductId: string | null
): string | null {
  if (viewingProductId) return viewingProductId;
  for (let i = history.length - 1; i >= 0; i--) {
    const ids = history[i]?.productIds;
    if (ids && ids.length > 0) {
      return ids[0];
    }
  }
  return null;
}

function formatProductSummaryReply(product: StoredProductRecord): string {
  const priceText = product.originalPriceFormatted
    ? `${product.priceFormatted} (marked down from ${product.originalPriceFormatted})`
    : product.priceFormatted;

  return `${product.name} (${product.gender === 'women' ? "Women's" : "Men's"} ${
    product.category
  }) is ${priceText} and is currently ${product.availabilityLabel} in sizes ${product.sizes.join(
    ', '
  )} and colors ${product.colors.join(', ')}.\n\n${product.description}`;
}

export function generateLocalChatbotReply(
  rawQuery: string,
  context: ChatbotContextInput
): ChatbotReply {
  const kb: StoredKnowledgeBase = getChatbotKnowledgeBase();
  const normalized = normalizeText(rawQuery);
  const rawTokens = tokenize(normalized);
  const expandedTokens = expandTokens(rawTokens);

  if (!normalized) {
    return {
      text: 'Please type a question about our pieces, prices, stock, discounts, or delivery.',
      productIds: [],
      followUps: ['What products do you have?', 'What are your best sellers?'],
    };
  }

  // 1. Greeting check
  if (/^(hi|hello|hey|assalam|salam|good morning|good evening|greetings)\b/.test(normalized) && rawTokens.length <= 4) {
    return {
      text: `Hello and welcome to ${kb.policies.storeName}. I can help you search our ${kb.products.length} garments, filter by budget, check stock & sizes, view your bag, or explain shipping and promo codes.`,
      productIds: kb.products.filter((p) => p.bestseller).slice(0, 2).map((p) => p.id),
      followUps: ['What products do you have?', 'Show me products under 35000', 'Do you have any discounts?'],
    };
  }

  // 2. Non-catalog category guard (Rule #9: never pretend to have items not in store)
  const requestedNonCatalog = NON_CATALOG_CATEGORIES.find((cat) =>
    rawTokens.some((t) => t === cat || fuzzyWordMatch(t, cat))
  );
  if (requestedNonCatalog) {
    const womenCats = kb.categories
      .filter((c) => c.gender === 'women')
      .map((c) => c.name)
      .join(', ');
    const menCats = kb.categories
      .filter((c) => c.gender === 'men')
      .map((c) => c.name)
      .join(', ');
    return {
      text: `SÉVRE is an apparel and luxury fashion house, so we do not carry ${requestedNonCatalog}.\n\nOur Women's collection includes ${womenCats}, and our Men's collection includes ${menCats}.`,
      productIds: [],
      followUps: ['What products do you have?', 'Show me best sellers', 'Show accessories'],
    };
  }

  // 3. Context-aware reference ("this product", "this piece", "it", "price of this", "available sizes")
  const refersToCurrentProduct =
    /\b(this product|this piece|this item|this garment|this coat|this dress|this shirt|this jacket|this blazer|it|its)\b/.test(
      normalized
    );
  const contextProductId = findLastContextProductId(context.history, context.viewingProductId);
  const contextProduct = contextProductId
    ? kb.products.find((p) => p.id === contextProductId)
    : undefined;

  if (refersToCurrentProduct && contextProduct) {
    const asksPrice = /\b(price|cost|how much|rate|pkr|rs)\b/.test(normalized);
    const asksStock = /\b(stock|available|availability|size|sizes|color|colors|left)\b/.test(normalized);

    if (asksPrice && !asksStock) {
      return {
        text: `${contextProduct.name} is priced at ${contextProduct.priceFormatted}${
          contextProduct.originalPriceFormatted
            ? ` (reduced from ${contextProduct.originalPriceFormatted})`
            : ''
        }. You can also apply ATELIER30 (30% off) or WELCOME10 (10% off) in your Shopping Bag.`,
        productIds: [contextProduct.id],
        followUps: ['Is it in stock?', 'How long does delivery take?', 'How can I place an order?'],
      };
    }

    if (asksStock) {
      return {
        text: `Yes — ${contextProduct.name} is ${contextProduct.availabilityLabel}. Available sizes: ${contextProduct.sizes.join(
          ', '
        )}. Available colors: ${contextProduct.colors.join(', ')}.`,
        productIds: [contextProduct.id],
        followUps: ['What is its price?', 'How can I place an order?'],
      };
    }

    return {
      text: formatProductSummaryReply(contextProduct),
      productIds: [contextProduct.id],
      followUps: ['Do you have any discounts?', 'How can I place an order?'],
    };
  }

  // 4. Shopping Bag / Cart status query
  if (/\b(my bag|my cart|in my bag|in my cart|cart total|bag total|shopping bag)\b/.test(normalized)) {
    const count = context.cart.reduce((s, item) => s + item.qty, 0);
    if (count === 0) {
      return {
        text: 'Your Shopping Bag is currently empty. Would you like recommendations from our best sellers or pieces under PKR 40,000?',
        productIds: kb.products.filter((p) => p.bestseller).slice(0, 2).map((p) => p.id),
        followUps: ['What are your best sellers?', 'Show me products under 40000'],
      };
    }
    const subtotal = context.cart.reduce((s, i) => s + i.price * i.qty, 0);
    const rate = context.promoCode === 'ATELIER30' ? 0.3 : context.promoCode === 'WELCOME10' ? 0.1 : 0;
    const discountAmt = Math.round(subtotal * rate);
    const afterDiscount = subtotal - discountAmt;
    const shipping =
      afterDiscount < kb.policies.freeShippingThreshold ? kb.policies.standardShippingFee : 0;
    const total = afterDiscount + shipping;
    const summaryLines = context.cart
      .map((i) => `• ${i.qty}× ${i.name} (${i.size}, ${i.color}) — ${formatPKR(i.price * i.qty)}`)
      .join('\n');

    return {
      text: `You currently have ${count} ${count === 1 ? 'item' : 'items'} in your Shopping Bag:\n${summaryLines}\n\nSubtotal: ${formatPKR(
        subtotal
      )}${
        discountAmt > 0 ? `\nDiscount (${context.promoCode}): -${formatPKR(discountAmt)}` : ''
      }\nShipping: ${shipping === 0 ? 'Complimentary' : formatPKR(shipping)}\nEstimated Total: ${formatPKR(
        total
      )}`,
      productIds: context.cart.slice(0, 3).map((i) => i.id),
      followUps: context.promoCode
        ? ['How can I place an order?', 'Delivery timeframe?']
        : ['Do you have any discounts?', 'How can I place an order?'],
    };
  }

  // 5. Price / Budget Intent Search (e.g., "under 30000", "cheap products", "between 30k and 60k")
  const priceIntent = parsePriceIntent(normalized);
  if (priceIntent.mode) {
    // Check if user also filtered by gender or category
    const wantsWomen = /\b(women|womens|woman|ladies|female)\b/.test(normalized);
    const wantsMen = /\b(men|mens|man|male|guys)\b/.test(normalized);
    const basePool = kb.products.filter((p) => {
      if (wantsWomen && !wantsMen) return p.gender === 'women';
      if (wantsMen && !wantsWomen) return p.gender === 'men';
      return true;
    });

    if (priceIntent.mode === 'under' && priceIntent.max !== undefined) {
      const matches = basePool
        .filter((p) => p.price <= priceIntent.max!)
        .sort((a, b) => a.price - b.price);

      if (matches.length === 0) {
        const lowest = [...basePool].sort((a, b) => a.price - b.price).slice(0, 3);
        return {
          text: `We do not have any pieces priced under ${formatPKR(
            priceIntent.max
          )} right now. Our most accessible pieces start at ${lowest[0].priceFormatted} — you can also apply code ATELIER30 in your Shopping Bag for 30% off any item.`,
          productIds: lowest.map((p) => p.id),
          followUps: ['Do you have any discounts?', 'Show me all categories'],
        };
      }

      return {
        text: `I found ${matches.length} ${matches.length === 1 ? 'piece' : 'pieces'} priced at or under ${formatPKR(
          priceIntent.max
        )} (all currently in stock):`,
        productIds: matches.slice(0, 4).map((p) => p.id),
        followUps: ['Do you have any discounts?', 'What are your delivery charges?'],
      };
    }

    if (priceIntent.mode === 'over' && priceIntent.min !== undefined) {
      const matches = basePool
        .filter((p) => p.price >= priceIntent.min!)
        .sort((a, b) => a.price - b.price);
      if (matches.length === 0) {
        return {
          text: `None of our current garments exceed ${formatPKR(priceIntent.min)}. Our flagship Double-Faced Wool Overcoat is ${formatPKR(95000)}.`,
          productIds: [kb.products[0].id],
          followUps: ['Show me best sellers', 'What products do you have?'],
        };
      }
      return {
        text: `Here are our tailored pieces priced from ${formatPKR(priceIntent.min)} and above:`,
        productIds: matches.slice(0, 4).map((p) => p.id),
        followUps: ['Do you have any discounts?', 'How can I place an order?'],
      };
    }

    if (priceIntent.mode === 'between' && priceIntent.min !== undefined && priceIntent.max !== undefined) {
      const matches = basePool
        .filter((p) => p.price >= priceIntent.min! && p.price <= priceIntent.max!)
        .sort((a, b) => a.price - b.price);
      if (matches.length === 0) {
        const nearest = [...basePool].sort((a, b) => a.price - b.price).slice(0, 3);
        return {
          text: `We do not currently have items between ${formatPKR(priceIntent.min)} and ${formatPKR(
            priceIntent.max
          )}. Here are our nearest-priced options:`,
          productIds: nearest.map((p) => p.id),
          followUps: ['What products do you have?', 'Do you have any discounts?'],
        };
      }
      return {
        text: `Found ${matches.length} ${matches.length === 1 ? 'piece' : 'pieces'} between ${formatPKR(
          priceIntent.min
        )} and ${formatPKR(priceIntent.max)}:`,
        productIds: matches.slice(0, 4).map((p) => p.id),
        followUps: ['Do you have any discounts?', 'What are your delivery charges?'],
      };
    }

    if (priceIntent.mode === 'cheapest') {
      const lowest = [...basePool].sort((a, b) => a.price - b.price).slice(0, 4);
      return {
        text: `Here are our most affordable pieces, starting from ${lowest[0].priceFormatted}. You can also save an additional 30% with code ATELIER30 in your Shopping Bag:`,
        productIds: lowest.map((p) => p.id),
        followUps: ['Show me products under 35000', 'Do you have any discounts?'],
      };
    }

    if (priceIntent.mode === 'expensive') {
      const highest = [...basePool].sort((a, b) => b.price - a.price).slice(0, 4);
      return {
        text: `Here are our flagship luxury outerwear and tailoring pieces:`,
        productIds: highest.map((p) => p.id),
        followUps: ['What are your best sellers?', 'Tell me about your return policy'],
      };
    }
  }

  // 6. Sale / Discounts / Coupons
  if (/\b(discount|discounts|coupon|coupons|promo|code|codes|sale|offer|offers|deal|deals|privilege|markdown)\b/.test(normalized)) {
    const saleProducts = kb.products.filter((p) => p.originalPrice !== null);
    return {
      text: `We offer two active privilege codes you can apply in your Shopping Bag (/bag):\n• ATELIER30 — 30% off your order\n• WELCOME10 — 10% off your order\n\nWe also have ${saleProducts.length} garments on direct markdown right now:`,
      productIds: saleProducts.slice(0, 4).map((p) => p.id),
      followUps: ['How can I place an order?', 'What are your delivery charges?'],
    };
  }

  // 7. Best Sellers / Recommendations / Trending / New Arrivals
  if (/\b(best seller|best sellers|bestseller|bestsellers|popular|top rated|most loved)\b/.test(normalized)) {
    const best = kb.products.filter((p) => p.bestseller).slice(0, 4);
    return {
      text: `Our most-loved SÉVRE best sellers right now (all in stock):`,
      productIds: best.map((p) => p.id),
      followUps: ['Do you have any discounts?', 'Show me women products', 'Show me men products'],
    };
  }

  if (/\b(recommend|recommendation|suggest|trending|new arrival|new arrivals|latest)\b/.test(normalized)) {
    const featured = kb.products.filter((p) => p.trending || p.badge === 'New').slice(0, 4);
    return {
      text: `I recommend these signature new-season and trending pieces from our Atelier collection:`,
      productIds: featured.map((p) => p.id),
      followUps: ['Show me products under 45000', 'What are your best sellers?'],
    };
  }

  // 8. FAQ / Store Policies Matching (Delivery, Returns, Payment, Order Steps, Contact Support)
  let bestFaq: { faq: (typeof kb.faqs)[number]; score: number } | null = null;
  for (const faq of kb.faqs) {
    let score = 0;
    for (const kw of faq.keywords) {
      if (normalized.includes(kw)) score += kw.includes(' ') ? 14 : 10;
      else if (rawTokens.some((t) => fuzzyWordMatch(t, kw))) score += 7;
    }
    if (!bestFaq || score > bestFaq.score) {
      bestFaq = { faq, score };
    }
  }

  // Only short-circuit to FAQ if no specific product name strongly dominates
  const scoredProducts = kb.products
    .map((product) => ({
      product,
      score: scoreProduct(product, rawTokens, expandedTokens, normalized),
    }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score);

  const topProductScore = scoredProducts[0]?.score ?? 0;

  if (bestFaq && bestFaq.score >= 10 && bestFaq.score >= topProductScore) {
    return {
      text: bestFaq.faq.answer,
      productIds: [],
      followUps: bestFaq.faq.followUps,
    };
  }

  // 9. Catalog overview ("What products do you have?", "Which products are available?", "Show all")
  if (
    /\b(what products|what do you sell|all products|full collection|show catalog|catalog|available products|which products|have you got)\b/.test(
      normalized
    )
  ) {
    const womenCats = kb.categories
      .filter((c) => c.gender === 'women')
      .map((c) => c.name)
      .join(', ');
    const menCats = kb.categories
      .filter((c) => c.gender === 'men')
      .map((c) => c.name)
      .join(', ');
    return {
      text: `We carry ${kb.products.length} in-stock garments across Women's (${womenCats}) and Men's (${menCats}), priced from ${formatPKR(
        18200
      )} to ${formatPKR(95000)}. Here are 4 highlights to explore:`,
      productIds: kb.products.filter((p) => p.bestseller).slice(0, 4).map((p) => p.id),
      followUps: ['Show me products under 40000', 'Show me women jackets', 'Do you have any discounts?'],
    };
  }

  // 10. Specific Product / Category / Availability Search
  if (scoredProducts.length > 0 && topProductScore >= 8) {
    const topMatches = scoredProducts.slice(0, 4).map((s) => s.product);
    const single = topMatches[0];
    const isExactSingleFocus =
      topMatches.length === 1 || (scoredProducts[0].score - (scoredProducts[1]?.score ?? 0) >= 12);

    if (isExactSingleFocus) {
      return {
        text: formatProductSummaryReply(single),
        productIds: [single.id],
        followUps: ['Is there a discount code?', 'What are the delivery charges?', 'How can I place an order?'],
      };
    }

    return {
      text: `I found ${topMatches.length} matching pieces in stock from our collection:`,
      productIds: topMatches.map((p) => p.id),
      followUps: ['Show me products under 50000', 'Do you have any discounts?'],
    };
  }

  // 11. Gender-only browsing ("show women", "men's collection")
  if (/\b(women|womens|woman|ladies)\b/.test(normalized)) {
    const womenItems = kb.products.filter((p) => p.gender === 'women').slice(0, 4);
    return {
      text: `Here are featured pieces from our Women's collection (all available in stock):`,
      productIds: womenItems.map((p) => p.id),
      followUps: ['Women dresses', 'Women jackets', 'Show products under 50000'],
    };
  }

  if (/\b(men|mens|man|gentlemen)\b/.test(normalized)) {
    const menItems = kb.products.filter((p) => p.gender === 'men').slice(0, 4);
    return {
      text: `Here are featured pieces from our Men's collection (all available in stock):`,
      productIds: menItems.map((p) => p.id),
      followUps: ['Men shirts', 'Men trousers', 'Show products under 45000'],
    };
  }

  // 12. Honest fallback when question is outside local knowledge base (Rule #9)
  return {
    text: `I did not find an exact match for "${rawQuery.trim()}" in our local store knowledge base. You can ask me about garments (coats, blazers, silk dresses, shirts, trousers, denim, hoodies, kurtas, accessories), budgets (e.g. "under 35000"), discount codes, shipping, returns, or contact our team directly on WhatsApp (${kb.policies.supportWhatsApp}).`,
    productIds: [],
    followUps: [
      'What products do you have?',
      'What are your best sellers?',
      'Delivery & return policies',
    ],
  };
}
