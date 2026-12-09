import type { Metadata } from 'next';
import { WishlistClient } from '@/components/WishlistClient';

export const metadata: Metadata = {
  title: 'Wishlist — SÉVRE',
  description: 'Your curated SÉVRE Atelier wardrobe wishlist.',
};

export default function WishlistPage() {
  return <WishlistClient />;
}
