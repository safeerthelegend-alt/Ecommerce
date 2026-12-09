import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getProductById, PRODUCTS } from '@/lib/catalog';
import { ProductDetailsClient } from '@/components/ProductDetailsClient';

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const product = getProductById(id);
  if (!product) return { title: 'Piece Not Found — SÉVRE' };
  return {
    title: `${product.name} — SÉVRE`,
    description: product.description,
  };
}

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ id: p.id }));
}

export default async function ProductDetailPage({ params }: PageProps) {
  const { id } = await params;
  const product = getProductById(id);
  if (!product) notFound();
  return <ProductDetailsClient product={product} />;
}
