import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { CollectionClient } from '@/components/CollectionClient';

export const metadata: Metadata = {
  title: "Men's Collection — SÉVRE",
  description:
    'Architectural outerwear, organic cotton shirting, tailored trousers, and modern traditional wear crafted for everyday poise.',
};

export default function MensCollectionPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-light-surface" />}>
      <CollectionClient gender="men" />
    </Suspense>
  );
}
