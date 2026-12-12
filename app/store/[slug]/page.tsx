import { Metadata } from 'next';
import { Suspense } from 'react';
import ProductView from './product-view';

type Props = { params: Promise<{ slug: string }> };

/** Title, description and cover for link previews (WhatsApp, Instagram, X). */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/store/products/${encodeURIComponent(slug)}`, { next: { revalidate: 300 } });
    if (!res.ok) throw new Error();
    const p = (await res.json()).data as { title: string; summary: string; description: string; coverUrl: string | null };
    const description = (p.summary || p.description).replace(/\s+/g, ' ').slice(0, 160);
    return {
      title: `${p.title} | Upbreed Learn`,
      description,
      openGraph: { title: p.title, description, images: p.coverUrl ? [{ url: p.coverUrl }] : undefined },
      twitter: { card: p.coverUrl ? 'summary_large_image' : 'summary', title: p.title, description },
    };
  } catch {
    return { title: 'Upbreed Learn | Store' };
  }
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  return (
    <Suspense>
      <ProductView slug={slug} />
    </Suspense>
  );
}
