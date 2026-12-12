'use client';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import type { CourseSale, SalePrice } from '@/lib/constants';
import { https } from '@/lib/https';
import { apiError } from '@/lib/sessions';
import { cn } from '@/lib/utils';
import { useMutation } from '@tanstack/react-query';
import { LoaderCircle, Lock } from 'lucide-react';
import { useQueryState } from 'nuqs';
import { useState } from 'react';
import { toast } from 'sonner';

export const formatPrice = (amount: number, currency: string) =>
  `${currency === 'NGN' ? '₦' : '$'}${amount.toLocaleString('en', { maximumFractionDigits: 2 })}`;

const endDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en', { day: 'numeric', month: 'long' });

/** Price shown on the course page; early bird shows the regular price struck through. */
function PriceLine({ price, big }: { price: SalePrice; big?: boolean }) {
  return (
    <span className="flex flex-wrap items-baseline gap-2">
      <span className={cn('font-bold text-[#00230F]', big ? 'text-3xl' : 'text-xl')}>{formatPrice(price.amount, price.currency)}</span>
      {price.earlyBird && <span className="text-sm text-[#8A8A8A] line-through">{formatPrice(price.regularAmount, price.currency)}</span>}
    </span>
  );
}

/** The "Buy this class" box for courses sold on their own. */
export function BuyBox(props: { courseId: string; title: string; sale: CourseSale; signedIn: boolean; open: boolean; setOpen: (v: boolean) => void }) {
  const { courseId, title, sale, signedIn, open, setOpen } = props;
  const [currency, setCurrency] = useState<'NGN' | 'USD'>(sale.defaultCurrency ?? 'NGN');
  const price = sale.prices.find(p => p.currency === currency) ?? sale.prices[0];
  if (!price) return null;

  return (
    <>
      <div className="flex w-full max-w-xl flex-col gap-4 rounded-2xl border border-[#D0EA50] bg-[#F7FBE8] p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex flex-col gap-1">
            <p className="text-xs font-semibold tracking-wide text-[#305B43] uppercase">{price.earlyBird ? 'Early-bird price' : 'Own this class'}</p>
            <PriceLine price={price} big />
            {price.earlyBird && price.earlyBirdEndsAt && (
              <p className="text-xs text-[#5E6B63]">
                Until {endDate(price.earlyBirdEndsAt)}, then {formatPrice(price.regularAmount, price.currency)}
              </p>
            )}
          </div>
          {sale.prices.length > 1 && (
            <div className="flex rounded-full border border-[#C9D9A0] p-0.5 text-xs font-semibold">
              {sale.prices.map(p => (
                <button
                  key={p.currency}
                  onClick={() => setCurrency(p.currency)}
                  className={cn('cursor-pointer rounded-full px-3 py-1.5', p.currency === currency ? 'bg-[#00230F] text-[#D0EA50]' : 'text-[#305B43]')}
                >
                  {p.currency === 'NGN' ? '₦ Naira' : '$ USD'}
                </button>
              ))}
            </div>
          )}
        </div>
        <ul className="flex flex-col gap-1 text-sm text-[#3A3A3A]">
          <li>· Every lesson, yours to keep</li>
          <li>· Watch on your phone or computer</li>
          <li>· {currency === 'NGN' ? 'Pay by card or bank transfer' : 'Pay by card'}</li>
        </ul>
        <Button className="w-full sm:w-max" onClick={() => setOpen(true)}>
          Buy this class · {formatPrice(price.amount, price.currency)}
        </Button>
      </div>
      <CheckoutDialog open={open} setOpen={setOpen} courseId={courseId} title={title} price={price} signedIn={signedIn} />
    </>
  );
}

function CheckoutDialog(props: { open: boolean; setOpen: (v: boolean) => void; courseId: string; title: string; price: SalePrice; signedIn: boolean }) {
  const { open, setOpen, courseId, title, price, signedIn } = props;
  const [, setAuth] = useQueryState('auth');
  const [refTag] = useQueryState('ref');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [applied, setApplied] = useState<{ code: string; amount: number; percentOff: number } | null>(null);
  const total = applied?.amount ?? price.amount;

  const apply = useMutation({
    mutationFn: () => https.post(`/purchase/course/${courseId}/discount`, { code, currency: price.currency }).then(r => r.data.data),
    onSuccess: d => {
      setApplied({ code: d.code, amount: d.amount, percentOff: d.percentOff });
      toast.success(`${d.percentOff}% off applied`);
    },
    onError: e => {
      setApplied(null);
      toast.error('Code not applied', { description: apiError(e) });
    },
  });

  const pay = useMutation({
    mutationFn: () =>
      https
        .post(`/purchase/course/${courseId}/checkout`, {
          currency: price.currency,
          ...(signedIn ? {} : { name: name.trim(), email: email.trim() }),
          ...(applied ? { code: applied.code } : {}),
          ...(refTag ? { ref: refTag } : {}),
        })
        .then(r => r.data.data as { authorizationUrl: string }),
    onSuccess: d => {
      window.location.href = d.authorizationUrl;
    },
    onError: e => toast.error('Could not start payment', { description: apiError(e) }),
  });

  const ready = signedIn || (name.trim().length > 1 && /^\S+@\S+\.\S+$/.test(email.trim()));

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="custom-font max-h-[calc(100dvh/var(--site-zoom,1)-2rem)] overflow-auto text-[#00230F] sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Buy this class</DialogTitle>
          <DialogDescription className="line-clamp-2">{title}</DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-4">
          {!signedIn && (
            <>
              <div className="flex flex-col gap-2">
                <Input value={name} onChange={e => setName(e.target.value)} placeholder="Your full name" autoComplete="name" />
                <Input value={email} onChange={e => setEmail(e.target.value)} placeholder="Your email" type="email" autoComplete="email" />
                <p className="text-xs text-[#6F6F6F]">We&apos;ll email your login here so you can start watching straight away.</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  setAuth('login');
                }}
                className="w-max cursor-pointer text-xs font-semibold text-[#305B43] underline"
              >
                Already have an account? Log in first
              </button>
            </>
          )}
          <div className="flex gap-2">
            <Input value={code} onChange={e => setCode(e.target.value.toUpperCase())} placeholder="Discount code (optional)" />
            <Button variant="outline" disabled={!code.trim() || apply.isPending} onClick={() => apply.mutate()}>
              {apply.isPending ? 'Checking…' : 'Apply'}
            </Button>
          </div>
          <div className="flex items-center justify-between rounded-xl bg-[#F4F6F2] px-4 py-3 text-sm">
            <span>Total{applied ? ` (${applied.percentOff}% off)` : price.earlyBird ? ' (early bird)' : ''}</span>
            <span className="text-lg font-bold">{formatPrice(total, price.currency)}</span>
          </div>
          <Button className="w-full" disabled={!ready || pay.isPending} onClick={() => pay.mutate()}>
            {pay.isPending ? <LoaderCircle className="size-4 animate-spin" /> : <Lock className="size-4" />}
            Pay {formatPrice(total, price.currency)} securely
          </Button>
          <p className="text-center text-[11px] text-[#8A8A8A]">
            {price.currency === 'NGN' ? 'Card or bank transfer, in naira.' : 'Card, in US dollars.'} You&apos;ll go to a secure payment page to pay.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
