'use client';

import Splash from '@/components/splash';
import Footer from '@/components/footer';
import QueryProvider from '@/lib/query-provider';
import { NuqsAdapter } from 'nuqs/adapters/next/app';
import ContactUs from './contact-us';
import Gifts from './gifts';
import Navbar from '@/components/navbar';
import AuthPages from '@/components/auth';
import { Suspense } from 'react';
import { Toaster } from '@/components/ui/sonner';
import { CreateFooter, CreateNav, SiteContext } from '@/components/create/chrome';

// Desktop: show the site at 90% size, and shrink it further on screens narrower than the 1280px designs.
const SITE_SCALE = 0.9;
// Zooms the page content only (not the whole document), so pop-up menus, dialogs and dropdowns,
// which open outside the content, are positioned correctly under the button that opened them.
// Runs from inside #site-zoom-root, before the page paints.
const FIT_TO_DESIGN = `(function(){var d=document.currentScript.parentElement;function f(){var w=window.innerWidth;var z=w>=1024?${SITE_SCALE}*Math.min(1,w/1280):1;d.style.zoom=z===1?'':String(z);d.style.setProperty('--site-zoom',String(z));}f();window.addEventListener('resize',f);})();`;

/** Everything around a page: the main site's chrome, or the creator marketplace's. */
export default function SiteShell({ site, base, children }: { site: 'main' | 'create'; base: string; children: React.ReactNode }) {
  return (
    <SiteContext.Provider value={{ site, base }}>
      {site === 'main' && <Splash />}
      <QueryProvider>
        <Suspense>
          <NuqsAdapter>
            <AuthPages />
            {site === 'create' ? (
              <div className="min-h-dvh bg-[#F6F7F3] text-[#00230F]">
                <CreateNav />
                <main>{children}</main>
                <CreateFooter />
              </div>
            ) : (
              /* The designs are drawn for a 1280px-wide screen: on laptops, scale the content to 90%
                  so it looks like the design instead of oversized. */
              <div id="site-zoom-root" suppressHydrationWarning>
                <script dangerouslySetInnerHTML={{ __html: FIT_TO_DESIGN }} />
                <Navbar />
                <main className="pt-22.25">{children}</main>
                <Footer />
              </div>
            )}
            {site === 'main' && <ContactUs />}
            {site === 'main' && <Gifts />}
            <Toaster />
          </NuqsAdapter>
        </Suspense>
      </QueryProvider>
    </SiteContext.Provider>
  );
}
