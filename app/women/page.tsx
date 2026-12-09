import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { CollectionClient } from '@/components/CollectionClient';

export const metadata: Metadata = {
  title: "Women's Collection — SÉVRE",
  description:
    'Fluid silk dresses, double-breasted tailoring, pleated midi skirts, and artisanal occasion silhouettes.',
};

export default function WomensCollectionPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-light-surface" />}>
      <CollectionClient gender="women" />
    </Suspense>
  );
}
