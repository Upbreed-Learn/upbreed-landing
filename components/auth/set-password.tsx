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
import { https } from '@/lib/https';
import useSendRequest from '@/lib/hooks/useSendRequest';
import { useDeviceFingerprint } from '@/lib/queries/hooks';
import { queryKeys } from '@/lib/queries/query-keys';
import { useQueryClient } from '@tanstack/react-query';
import { Eye, EyeOff, LoaderPinwheelIcon } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useQueryState } from 'nuqs';
import { useState } from 'react';
import PasswordHints from './password-hints';

const strong = (pw: string) => pw.length >= 8 && /[A-Z]/.test(pw) && /[a-z]/.test(pw) && /\d/.test(pw) && /[^A-Za-z0-9]/.test(pw);

/**
 * Opens from the link emailed after buying a class (?auth=set-password&email=…&token=…&next=…):
 * they choose a password, are signed straight in, and go to the class.
 */
const SetPasswordDialog = () => {
  const [auth, setAuth] = useQueryState('auth');
  const [email] = useQueryState('email');
  const [token] = useQueryState('token');
  const [next] = useQueryState('next');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [view, setView] = useState(false);
  const { data: deviceFingerprint } = useDeviceFingerprint();
  const router = useRouter();
  const queryClient = useQueryClient();
  // Only same-site paths, so the link can't send people elsewhere.
  const goTo = next && next.startsWith('/') && !next.startsWith('//') ? next : '/student/home';

  const { mutate, isPending } = useSendRequest<
    { password: string },
    { data: { token?: string } }
  >({
    mutationFn: ({ password }) =>
      https.post('/auth/password/set', { email, token, password, deviceSignature: deviceFingerprint, userType: 'USER' }),
    errorToast: { title: 'Could not set your password', description: 'The link may have expired. Use "Forgot password" on the login screen.' },
    cookie: { name: 'rf', getValue: r => r?.data?.token ?? '' },
    onSuccessCallback: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.token });
      router.push(goTo.includes('?') ? goTo : `${goTo}?play=1`);
    },
  });

  const ok = strong(password) && password === confirm && Boolean(email && token && deviceFingerprint);

  return (
    <Dialog open={auth === 'set-password'} onOpenChange={o => !o && setAuth(null)}>
      <DialogContent className="custom-font max-h-[calc(100dvh/var(--site-zoom,1)-2rem)] overflow-auto text-[#00230F] sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Set your password</DialogTitle>
          <DialogDescription>
            For <b>{email}</b>. You&apos;ll use it to log in next time.
          </DialogDescription>
        </DialogHeader>
        <form
          className="flex flex-col gap-3"
          onSubmit={e => {
            e.preventDefault();
            if (ok) mutate({ password });
          }}
        >
          <div className="relative">
            <Input type={view ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} placeholder="New password" autoComplete="new-password" />
            <button type="button" onClick={() => setView(v => !v)} className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer text-[#8996A9]" aria-label={view ? 'Hide password' : 'Show password'}>
              {view ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          <PasswordHints value={password} />
          <Input type={view ? 'text' : 'password'} value={confirm} onChange={e => setConfirm(e.target.value)} placeholder="Type it again" autoComplete="new-password" />
          {confirm && confirm !== password && <p className="text-xs text-[#B42318]">The passwords don&apos;t match.</p>}
          <Button type="submit" disabled={!ok || isPending} className="mt-2 w-full">
            {isPending ? <LoaderPinwheelIcon className="animate-spin" /> : 'Save and start watching'}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default SetPasswordDialog;
