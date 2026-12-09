import type { Metadata } from 'next';
import { AccountClient } from '@/components/AccountClient';

export const metadata: Metadata = {
  title: 'Account — SÉVRE',
  description: 'Sign in or create a SÉVRE Atelier account.',
};

export default function AccountPage() {
  return <AccountClient />;
}
