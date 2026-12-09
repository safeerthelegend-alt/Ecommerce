import { redirect } from 'next/navigation';
import { getProductById, PRODUCTS } from '@/lib/catalog';

interface PageProps {
  searchParams: Promise<{ id?: string }>;
}

export default async function ProductIndexPage({ searchParams }: PageProps) {
  const { id } = await searchParams;
  const target = id && getProductById(id) ? id : PRODUCTS[0].id;
  redirect(`/product/${target}`);
}
