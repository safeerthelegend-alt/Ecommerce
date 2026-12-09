import type { Metadata } from 'next';
import { BagClient } from '@/components/BagClient';

export const metadata: Metadata = {
  title: 'Shopping Bag — SÉVRE',
  description: 'Review your selected SÉVRE garments before encrypted checkout.',
};

export default function ShoppingBagPage() {
  return <BagClient />;
}
