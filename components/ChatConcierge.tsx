'use client';

import React, { useRef, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import {
  ExternalLink,
  Maximize2,
  MessageSquare,
  Minus,
  RotateCcw,
  SendHorizontal,
  ShoppingBag,
  Sparkles,
  X,
} from 'lucide-react';
import { useStore } from '@/components/StoreProvider';
import { formatPKR, getProductById } from '@/lib/catalog';
import { getWhatsAppBusinessNumber, STORE_WHATSAPP_DISPLAY } from '@/lib/whatsapp';
import {
  ChatHistoryMessage,
  INITIAL_WELCOME_MESSAGE,
  generateChatMessageId,
  getServerHistorySnapshot,
  readConversationHistory,
  refreshChatbotKnowledgeBase,
  saveConversationHistory,
  subscribeConversationHistory,
} from '@/lib/chatbotStorage';
import { generateLocalChatbotReply } from '@/lib/chatbotEngine';

type WindowState = 'closed' | 'open' | 'minimized';

export function ChatConcierge() {
  const pathname = usePathname();
  const { cart, cartCount, promoCode, wishlist, addToCart } = useStore();

  const messages = useSyncExternalStore(
    subscribeConversationHistory,
    readConversationHistory,
    getServerHistorySnapshot
  );

  const [windowState, setWindowState] = useState<WindowState>('closed');
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const feedRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const replyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const viewingProductId =
    pathname && pathname.startsWith('/product/')
      ? decodeURIComponent(pathname.replace('/product/', '').split('/')[0] || '')
      : null;
  const viewingProduct = viewingProductId ? getProductById(viewingProductId) : undefined;

  const cartSubtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const hasUserMessages = messages.some((m) => m.role === 'user');
  const isProductPage = Boolean(pathname?.startsWith('/product/'));

  const scrollToBottom = () => {
    requestAnimationFrame(() => {
      if (feedRef.current) {
        feedRef.current.scrollTop = feedRef.current.scrollHeight;
      }
    });
  };

  const openChat = () => {
    refreshChatbotKnowledgeBase();
    setWindowState('open');
    setTimeout(() => {
      scrollToBottom();
      inputRef.current?.focus();
    }, 180);
  };

  const handleReset = () => {
    if (replyTimerRef.current) {
      clearTimeout(replyTimerRef.current);
      replyTimerRef.current = null;
    }
    setIsTyping(false);
    refreshChatbotKnowledgeBase();
    saveConversationHistory([
      {
        ...INITIAL_WELCOME_MESSAGE,
        followUps: viewingProduct
          ? [
              'What is the price of this product?',
              'Do you have this in stock?',
              'Do you have any discounts?',
            ]
          : INITIAL_WELCOME_MESSAGE.followUps,
        timestamp: new Date().toISOString(),
      },
    ]);
    setInput('');
  };

  const sendMessage = (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || isTyping) return;

    const userMsg: ChatHistoryMessage = {
      id: generateChatMessageId('u'),
      role: 'user',
      text: trimmed,
      timestamp: new Date().toISOString(),
    };

    const nextHistory = saveConversationHistory([...messages, userMsg]);
    setInput('');
    setIsTyping(true);
    scrollToBottom();

    replyTimerRef.current = setTimeout(() => {
      const localReply = generateLocalChatbotReply(trimmed, {
        currentPath: pathname || '/',
        viewingProductId: viewingProduct?.id ?? null,
        cart,
        promoCode,
        wishlistIds: wishlist,
        history: nextHistory,
      });

      const botMsg: ChatHistoryMessage = {
        id: generateChatMessageId('a'),
        role: 'assistant',
        text: localReply.text,
        productIds: localReply.productIds,
        followUps: localReply.followUps,
        timestamp: new Date().toISOString(),
      };

      saveConversationHistory([...nextHistory, botMsg]);
      setIsTyping(false);
      replyTimerRef.current = null;
      scrollToBottom();
    }, 240);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const quickPrompts = viewingProduct
    ? [
        'Price & stock of this piece?',
        'Any discounts available?',
        'How does delivery work?',
        'What are your best sellers?',
      ]
    : [
        'What products do you have?',
        'Show me products under 35000',
        'Do you have any discounts?',
        'Tell me about your return policy',
      ];

  return (
    <>
      <AnimatePresence mode="wait">
        {windowState === 'closed' && (
          <motion.button
            key="chat-launcher"
            type="button"
            onClick={openChat}
            initial={{ opacity: 0, y: 12, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.95 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            aria-label="Open SÉVRE Customer Support Concierge"
            className={`fixed right-4 sm:right-6 z-40 min-h-[50px] px-4 py-3 bg-light-primary text-light-on-primary border border-light-outline-variant shadow-xl inline-flex items-center gap-2.5 hover:bg-light-primary-container transition-colors ${
              isProductPage ? 'bottom-20 lg:bottom-6' : 'bottom-4 sm:bottom-6'
            }`}
          >
            <MessageSquare className="w-4 h-4 shrink-0" />
            <span className="font-label text-label-md uppercase whitespace-nowrap">
              Concierge
            </span>
            {hasUserMessages && (
              <span className="w-2 h-2 rounded-full bg-light-secondary-container shrink-0" />
            )}
          </motion.button>
        )}

        {windowState === 'minimized' && (
          <motion.div
            key="chat-minimized"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            className={`fixed right-4 sm:right-6 z-40 bg-light-primary text-light-on-primary border border-light-outline-variant shadow-xl flex items-center gap-1 pl-4 pr-1.5 min-h-[48px] max-w-[calc(100vw-32px)] ${
              isProductPage ? 'bottom-20 lg:bottom-6' : 'bottom-4 sm:bottom-6'
            }`}
          >
            <button
              type="button"
              onClick={openChat}
              className="flex items-center gap-2.5 py-2 pr-2 text-left min-w-0"
              aria-label="Restore SÉVRE Concierge chat"
            >
              <Sparkles className="w-4 h-4 shrink-0 text-light-secondary-container" />
              <span className="font-label text-label-md uppercase truncate">
                SÉVRE Concierge
              </span>
            </button>
            <button
              type="button"
              onClick={openChat}
              aria-label="Expand chat"
              className="w-10 h-10 flex items-center justify-center hover:bg-light-primary-container transition-colors shrink-0"
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setWindowState('closed')}
              aria-label="Close chat"
              className="w-10 h-10 flex items-center justify-center hover:bg-light-primary-container transition-colors shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}

        {windowState === 'open' && (
          <motion.section
            key="chat-popup"
            role="dialog"
            aria-label="SÉVRE Customer Support Concierge"
            initial={{ opacity: 0, y: 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.97 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="fixed z-50 inset-x-3 bottom-3 h-[540px] max-h-[82dvh] sm:inset-x-auto sm:right-6 sm:bottom-6 sm:w-[400px] sm:h-[580px] sm:max-h-[calc(100vh-88px)] bg-light-surface border border-light-primary shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Header */}
            <header className="bg-light-primary text-light-on-primary px-4 py-3 flex items-center justify-between gap-2 shrink-0">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 shrink-0 text-light-secondary-container" />
                  <h2 className="font-headline text-[18px] leading-tight tracking-wide truncate">
                    SÉVRE Concierge
                  </h2>
                </div>
                <p className="font-label text-[10px] uppercase tracking-wider text-light-inverse-primary mt-0.5 truncate">
                  Atelier Style &amp; Order Advisor
                </p>
              </div>

              <div className="flex items-center shrink-0">
                {hasUserMessages && (
                  <button
                    type="button"
                    onClick={handleReset}
                    aria-label="Reset conversation"
                    title="New conversation"
                    className="w-10 h-10 flex items-center justify-center text-light-inverse-primary hover:text-light-on-primary hover:bg-light-primary-container transition-colors"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setWindowState('minimized')}
                  aria-label="Minimize chat"
                  title="Minimize"
                  className="w-10 h-10 flex items-center justify-center text-light-inverse-primary hover:text-light-on-primary hover:bg-light-primary-container transition-colors"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setWindowState('closed')}
                  aria-label="Close chat"
                  title="Close"
                  className="w-10 h-10 flex items-center justify-center text-light-inverse-primary hover:text-light-on-primary hover:bg-light-primary-container transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </header>

            {/* Live Store & Bag Context Strip */}
            <div className="bg-light-surface-container-low border-b border-light-outline-variant px-4 py-2 flex items-center justify-between gap-2 text-[11px] font-body text-light-on-surface-variant shrink-0">
              <span className="truncate">
                {viewingProduct
                  ? `Viewing: ${viewingProduct.name}`
                  : cartCount > 0
                  ? `Bag: ${cartCount} ${cartCount === 1 ? 'item' : 'items'} · ${formatPKR(cartSubtotal)}`
                  : '19 Atelier Pieces · Free Delivery ≥ PKR 25k'}
              </span>
              <div className="flex items-center gap-3 shrink-0">
                <Link
                  href="/bag"
                  className="font-label text-[10px] uppercase text-light-on-surface hover:text-light-secondary underline underline-offset-2 whitespace-nowrap"
                >
                  Bag ({cartCount})
                </Link>
                <a
                  href={`https://wa.me/${getWhatsAppBusinessNumber()}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`WhatsApp support ${STORE_WHATSAPP_DISPLAY}`}
                  className="font-label text-[10px] uppercase text-light-on-surface hover:text-light-secondary inline-flex items-center gap-0.5 whitespace-nowrap"
                >
                  <span>WhatsApp</span>
                  <ExternalLink className="w-2.5 h-2.5" />
                </a>
              </div>
            </div>

            {/* Messages Feed */}
            <div
              ref={feedRef}
              className="flex-1 overflow-y-auto px-3.5 py-4 flex flex-col gap-3.5 bg-light-surface"
            >
              {messages.map((msg, idx) => {
                const isLatestAssistant =
                  msg.role === 'assistant' && idx === messages.length - 1 && !isTyping;
                const matchedProducts = (msg.productIds ?? [])
                  .map((id) => getProductById(id))
                  .filter((p): p is NonNullable<typeof p> => Boolean(p));

                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col gap-2 ${
                      msg.role === 'user' ? 'items-end' : 'items-start'
                    }`}
                  >
                    <div
                      className={`max-w-[88%] px-3.5 py-2.5 font-body text-body-md whitespace-pre-wrap break-words ${
                        msg.role === 'user'
                          ? 'bg-light-primary text-light-on-primary'
                          : 'bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant'
                      }`}
                    >
                      {msg.text}
                    </div>

                    {/* Connected Live Product Cards */}
                    {matchedProducts.length > 0 && (
                      <div className="w-full flex flex-col gap-2">
                        {matchedProducts.map((product) => (
                          <div
                            key={`${msg.id}-${product.id}`}
                            className="bg-light-surface-container-lowest border border-light-outline-variant p-2.5 flex items-center gap-3"
                          >
                            <Link
                              href={`/product/${product.id}`}
                              className="relative w-14 h-16 bg-light-surface-container-low shrink-0 overflow-hidden"
                            >
                              <Image
                                src={product.image}
                                alt={product.name}
                                fill
                                sizes="56px"
                                className="object-cover"
                                referrerPolicy="no-referrer"
                              />
                            </Link>
                            <div className="min-w-0 flex-1">
                              <Link
                                href={`/product/${product.id}`}
                                className="font-title text-[13px] leading-snug text-light-on-surface hover:underline block truncate"
                              >
                                {product.name}
                              </Link>
                              <p className="font-body text-[11px] text-light-on-surface-variant line-clamp-1">
                                {product.description}
                              </p>
                              <div className="flex items-center gap-2 mt-0.5 tabular-nums">
                                <span className="font-body text-[12px] font-semibold text-light-on-surface">
                                  {formatPKR(product.price)}
                                </span>
                                {product.originalPrice && (
                                  <span className="font-body text-[11px] text-light-outline line-through">
                                    {formatPKR(product.originalPrice)}
                                  </span>
                                )}
                              </div>
                              <p className="font-label text-[10px] uppercase text-light-secondary mt-0.5 truncate">
                                In Stock · {product.sizes.join('/')}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => addToCart(product.id)}
                              aria-label={`Add ${product.name} to Bag`}
                              className="min-h-[36px] px-2.5 bg-light-primary text-light-on-primary font-label text-[10px] uppercase inline-flex items-center gap-1 hover:bg-light-primary-container transition-colors shrink-0"
                            >
                              <ShoppingBag className="w-3 h-3" />
                              <span>Add</span>
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Quick Follow-Up Suggestions */}
                    {isLatestAssistant &&
                      ((msg.followUps && msg.followUps.length > 0) || !hasUserMessages) && (
                        <div className="flex flex-wrap gap-1.5 pt-0.5 max-w-full">
                          {(msg.followUps && msg.followUps.length > 0
                            ? msg.followUps
                            : quickPrompts
                          ).map((promptText) => (
                            <button
                              key={promptText}
                              type="button"
                              onClick={() => sendMessage(promptText)}
                              className="text-left border border-light-outline-variant bg-light-surface-container-lowest hover:border-light-primary px-2.5 py-1.5 font-body text-[12px] text-light-on-surface transition-colors"
                            >
                              {promptText}
                            </button>
                          ))}
                        </div>
                      )}
                  </div>
                );
              })}

              {isTyping && (
                <div className="flex items-start">
                  <div className="bg-light-surface-container-lowest border border-light-outline-variant px-3.5 py-2.5 inline-flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-light-secondary animate-pulse" />
                    <span className="w-1.5 h-1.5 rounded-full bg-light-secondary animate-pulse [animation-delay:150ms]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-light-secondary animate-pulse [animation-delay:300ms]" />
                    <span className="font-label text-[10px] uppercase text-light-on-surface-variant ml-1">
                      Typing
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Message Input Form */}
            <form
              onSubmit={handleSubmit}
              className="border-t border-light-outline-variant bg-light-surface-container-lowest p-2.5 flex items-center gap-2 shrink-0"
            >
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about pieces, prices, sizes, delivery..."
                aria-label="Ask SÉVRE Concierge"
                maxLength={1500}
                className="flex-1 min-w-0 min-h-[44px] bg-light-surface border border-light-outline-variant px-3 py-2 text-base sm:text-body-md text-light-on-surface placeholder:text-light-on-surface-variant rounded-none focus:border-light-primary focus:outline-none"
              />
              <button
                type="submit"
                disabled={isTyping || !input.trim()}
                aria-label="Send message"
                className="min-w-[44px] min-h-[44px] bg-light-primary text-light-on-primary flex items-center justify-center hover:bg-light-primary-container transition-colors disabled:opacity-45 disabled:cursor-not-allowed shrink-0"
              >
                <SendHorizontal className="w-4 h-4" />
              </button>
            </form>
          </motion.section>
        )}
      </AnimatePresence>
    </>
  );
}
