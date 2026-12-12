'use client';

import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { https } from '@/lib/https';
import { apiError } from '@/lib/sessions';
import { useMutation } from '@tanstack/react-query';
import { LoaderCircle, Lock } from 'lucide-react';
import { useQueryState } from 'nuqs';
import { useState } from 'react';
import { toast } from 'sonner';
import { money, type StorePrice } from './shared';

/** Name and email (or nothing, when signed in), then off to the secure payment page. */
export function StoreCheckout(props: { open: boolean; setOpen: (v: boolean) => void; slug: string; title: string; price: StorePrice; signedIn: boolean; refTag: string | null }) {
  const { open, setOpen, slug, title, price, signedIn, refTag } = props;
  const [, setAuth] = useQueryState('auth');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');

  const pay = useMutation({
    mutationFn: () =>
      https
        .post(`/store/products/${slug}/checkout`, {
          currency: price.currency,
          ...(signedIn ? {} : { name: name.trim(), email: email.trim() }),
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
          <DialogTitle>Checkout</DialogTitle>
          <DialogDescription className="line-clamp-2">{title}</DialogDescription>
        </DialogHeader>
        <form
          className="flex flex-col gap-4"
          onSubmit={e => {
            e.preventDefault();
            if (ready && !pay.isPending) pay.mutate();
          }}
        >
          {!signedIn && (
            <>
              <div className="flex flex-col gap-2">
                <Input value={name} onChange={e => setName(e.target.value)} placeholder="Your full name" autoComplete="name" />
                <Input value={email} onChange={e => setEmail(e.target.value)} placeholder="Your email" type="email" autoComplete="email" />
                <p className="text-xs text-[#6F6F6F]">Your files go to this email, and to My downloads in your account.</p>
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
          <div className="flex items-center justify-between rounded-xl bg-[#F4F6F2] px-4 py-3 text-sm">
            <span>Total{price.onSale ? ' (sale price)' : ''}</span>
            <span className="flex items-baseline gap-2">
              {price.onSale && <s className="text-xs text-[#8A938D]">{money(price.regularAmount, price.currency)}</s>}
              <span className="text-lg font-bold">{money(price.amount, price.currency)}</span>
            </span>
          </div>
          <Button className="w-full" type="submit" disabled={!ready || pay.isPending}>
            {pay.isPending ? <LoaderCircle className="size-4 animate-spin" /> : <Lock className="size-4" />}
            Pay {money(price.amount, price.currency)} securely
          </Button>
          <p className="text-center text-[11px] text-[#8A8A8A]">
            {price.currency === 'NGN' ? 'Card or bank transfer, in naira.' : 'Card, in US dollars.'} You&apos;ll go to a secure payment page to pay.
          </p>
        </form>
      </DialogContent>
    </Dialog>
  );
}
