import { Metadata } from 'next';
import { Suspense } from 'react';
import AcademyView from './academy-view';

export async function generateMetadata(): Promise<Metadata> {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/store/academy`, { next: { revalidate: 300 } });
    const a = (await res.json()).data as { name: string; tagline: string; bio: string; photoUrl: string | null };
    const description = (a.tagline || a.bio).replace(/\s+/g, ' ').slice(0, 160);
    return { title: `${a.name} | Upbreed Learn`, description, openGraph: { title: a.name, description, images: a.photoUrl ? [{ url: a.photoUrl }] : undefined } };
  } catch {
    return { title: 'Horpload Academy | Upbreed Learn' };
  }
}

export default function AcademyPage() {
  return (
    <Suspense>
      <AcademyView />
    </Suspense>
  );
}
