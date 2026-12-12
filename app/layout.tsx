import localFont from 'next/font/local';
import { headers } from 'next/headers';
import SiteShell from '@/components/site-shell';
import './globals.css';
import { cn } from '@/lib/utils';

const myFont = localFont({
  src: [
    {
      path: '../public/fonts/trap/Trap-Regular.otf',
      weight: '400',
      style: 'normal',
    },
    {
      path: '../public/fonts/trap/Trap-Medium.otf',
      weight: '500',
      style: 'normal',
    },
    {
      path: '../public/fonts/trap/Trap-SemiBold.otf',
      weight: '600',
      style: 'normal',
    },
    {
      path: '../public/fonts/trap/Trap-Bold.otf',
      weight: '700',
      style: 'normal',
    },
    {
      path: '../public/fonts/trap/Trap-ExtraBold.otf',
      weight: '800',
      style: 'normal',
    },
    {
      path: '../public/fonts/trap/Trap-Black.otf',
      weight: '900',
      style: 'normal',
    },
  ],
});

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Set by proxy.ts: the creator marketplace (create.upbreedlearn.com or /create) or the main site.
  const h = await headers();
  const site = h.get('x-site') === 'create' ? 'create' : 'main';
  const base = h.get('x-site-base') ?? '/create';
  return (
    <html lang="en" suppressHydrationWarning>
      <head />
      <body className={cn(site === 'create' ? 'bg-[#F6F7F3]' : 'bg-[#00230F]', myFont.className)}>
        <SiteShell site={site} base={base}>
          {children}
        </SiteShell>
      </body>
    </html>
  );
}
