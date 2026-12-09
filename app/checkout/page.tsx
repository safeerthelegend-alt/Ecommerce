import type { Metadata } from 'next';
import { CheckoutClient } from '@/components/CheckoutClient';

export const metadata: Metadata = {
  title: 'Checkout — SÉVRE',
  description: 'Complete your SÉVRE Atelier order with express insured delivery.',
};

export default function CheckoutPage() {
  return <CheckoutClient />;
}
