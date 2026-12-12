'use client';

import { Button } from '@/components/ui/button';
import { https } from '@/lib/https';
import { useGetToken } from '@/lib/queries/hooks';
import { useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Badge } from '../payment-status';

type Status = 'processing' | 'success' | 'failed' | 'waiting';

// Card payments confirm in seconds; bank transfers can take a few minutes.
const TRIES = 24;
const WAIT_MS = 5000;

/** After paying for a store product. Works whether or not they're signed in. */
const ProductStatus = () => {
  const params = useSearchParams();
  const reference = params.get('reference') ?? params.get('trxref');
  const { data: tokenData } = useGetToken();
  const signedIn = Boolean(tokenData?.data.token);
  const qc = useQueryClient();
  const [status, setStatus] = useState<Status>('processing');
  const [info, setInfo] = useState<{ product: { slug: string; title: string; kind: string } | null; email: string | null }>({ product: null, email: null });

  useEffect(() => {
    if (!reference) return;
    let stopped = false;
    let tries = 0;
    const check = async () => {
      tries += 1;
      try {
        const r = await https.get('/store/verify', { params: { reference } });
        if (stopped) return;
        const d = r.data.data as { status: string; product: { slug: string; title: string; kind: string } | null; email: string | null };
        setInfo({ product: d.product, email: d.email });
        if (d.status === 'success') {
          setStatus('success');
          qc.invalidateQueries({ queryKey: ['store'] });
          return;
        }
        if (d.status === 'failed') return setStatus('failed');
      } catch {
        // try again below
      }
      if (stopped) return;
      if (tries >= TRIES) setStatus('waiting');
      else setTimeout(check, WAIT_MS);
    };
    check();
    return () => {
      stopped = true;
    };
  }, [reference, qc]);

  const backPath = info.product ? `/store/${info.product.slug}` : '/store';

  return (
    <section className="flex min-h-[calc(100vh/var(--site-zoom,1)-89px)] items-center justify-center bg-[#00230F] px-4 py-14">
      <div className="flex w-full max-w-sm flex-col items-center gap-5 rounded-2xl bg-white px-8 py-12 text-center text-[#00230F] shadow-xl">
        {!reference ? (
          <>
            <Badge kind="failed" />
            <h1 className="text-lg font-semibold">No payment to check</h1>
            <p className="text-sm text-[#737373]">This page opens after you pay for something in the store.</p>
            <Button asChild className="w-full">
              <Link href="/store">Go to the store</Link>
            </Button>
          </>
        ) : status === 'processing' ? (
          <>
            <Badge kind="processing" />
            <h1 className="text-lg font-semibold">Confirming your payment…</h1>
            <p className="text-sm text-[#737373]">Bank transfers can take a few minutes. Please keep this screen open.</p>
          </>
        ) : status === 'success' ? (
          <>
            <Badge kind="success" />
            <p className="text-xs font-semibold tracking-wide text-[#34A853] uppercase">Payment successful</p>
            {signedIn ? (
              <>
                <h1 className="text-lg/snug font-semibold">{info.product?.kind === 'BUNDLE' ? 'Everything in your bundle is unlocked' : 'Your files are ready'}</h1>
                <p className="text-sm text-[#737373]">We also emailed you the download links.</p>
                <Button asChild className="w-full">
                  <Link href="/student/downloads">Open My downloads</Link>
                </Button>
              </>
            ) : (
              <>
                <h1 className="text-lg/snug font-semibold">Check your email for your files</h1>
                <p className="text-sm text-[#737373]">
                  We sent the download links to <b>{info.email ?? 'your email'}</b>, with a link to set your password so you can come back to My downloads. It can take a minute to arrive; check spam too.
                </p>
                <Button asChild variant="outline" className="w-full">
                  <Link href={backPath}>Back to the store</Link>
                </Button>
              </>
            )}
          </>
        ) : status === 'waiting' ? (
          <>
            <Badge kind="processing" spin={false} />
            <h1 className="text-lg font-semibold">Still waiting for your bank</h1>
            <p className="text-sm text-[#737373]">
              If you paid by transfer, it can take a little longer. As soon as it arrives we&apos;ll email your files, so you can close this page.
            </p>
            <Button asChild variant="outline" className="w-full">
              <Link href={backPath}>Back to the store</Link>
            </Button>
          </>
        ) : (
          <>
            <Badge kind="failed" />
            <p className="text-xs font-semibold tracking-wide text-[#E5484D] uppercase">Payment failed</p>
            <h1 className="text-lg font-semibold">The payment didn&apos;t go through</h1>
            <p className="text-sm text-[#737373]">You have not been charged. If money left your account, it will be returned, or contact us and we&apos;ll sort it out.</p>
            <Button asChild className="w-full">
              <Link href={backPath}>Try again</Link>
            </Button>
          </>
        )}
      </div>
    </section>
  );
};

export default ProductStatus;
