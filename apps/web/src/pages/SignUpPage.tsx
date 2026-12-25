import { useState, type FormEvent } from 'react';
import { ArrowRight, Eye, EyeOff } from 'lucide-react';
import { AuthApiError } from '@/features/auth/auth.errors';
import { useAuth } from '@/features/auth/AuthProvider';
import { AuthShell, GoogleMark } from '@/components/auth/AuthShell';
import { Button } from '@/components/ui/button';

export function SignUpPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [message, setMessage] = useState('');
  const [pending, setPending] = useState(false);
  const { signUp } = useAuth();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    if (data.get('password') !== data.get('confirmPassword')) {
      setMessage('Passwords do not match. Please check and try again.');
      return;
    }
    setMessage('');
    setPending(true);
    try {
      await signUp(String(data.get('fullName')), String(data.get('email')), String(data.get('password')));
      setMessage('Owner account created. You can sign in now.');
    } catch (error) {
      setMessage(error instanceof AuthApiError ? error.message : 'Unable to create your account right now. Please try again.');
    } finally {
      setPending(false);
    }
  }

  return (
    <AuthShell
      eyebrow="A better way to manage"
      heading="Make room for a smoother hostel experience."
      description="Create your owner account and bring the everyday details of hostel life together."
      alternateText="Already have an account?"
      alternateAction="Sign in"
      alternateHref="/sign-in"
    >
      <div className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">For hostel owners</p>
        <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight">Create your account</h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">Start managing your hostel with clarity.</p>
      </div>
      <Button type="button" variant="outline" className="h-11 w-full rounded-xl bg-card" onClick={() => setMessage('Google Sign-Up is coming soon.')}>
        <GoogleMark /> Continue with Google
      </Button>
      <div className="my-5 flex items-center gap-4 text-xs text-muted-foreground"><span className="h-px flex-1 bg-border" />or create an account with email<span className="h-px flex-1 bg-border" /></div>

      <form onSubmit={submit} className="space-y-3.5">
        <label className="block text-sm font-medium" htmlFor="signup-name">Full name
          <input id="signup-name" name="fullName" type="text" autoComplete="name" required placeholder="Your full name" className="mt-1.5 h-10 w-full rounded-xl border border-input bg-card px-3.5 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-ring" />
        </label>
        <label className="block text-sm font-medium" htmlFor="signup-email">Email address
          <input id="signup-email" name="email" type="email" autoComplete="email" required placeholder="you@example.com" className="mt-1.5 h-10 w-full rounded-xl border border-input bg-card px-3.5 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-ring" />
        </label>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block text-sm font-medium" htmlFor="signup-password">Password
            <span className="relative mt-1.5 block">
              <input id="signup-password" name="password" type={showPassword ? 'text' : 'password'} autoComplete="new-password" minLength={12} maxLength={72} required placeholder="At least 12 characters" className="h-10 w-full rounded-xl border border-input bg-card px-3 pr-9 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-ring" />
              <button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword((value) => !value)} className="absolute inset-y-0 right-0 flex w-9 items-center justify-center text-muted-foreground">{showPassword ? <EyeOff size={16} /> : <Eye size={16} />}</button>
            </span>
          </label>
          <label className="block text-sm font-medium" htmlFor="signup-confirm">Confirm password
            <span className="relative mt-1.5 block">
              <input id="signup-confirm" name="confirmPassword" type={showConfirm ? 'text' : 'password'} autoComplete="new-password" minLength={12} maxLength={72} required placeholder="Re-enter password" className="h-10 w-full rounded-xl border border-input bg-card px-3 pr-9 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-ring" />
              <button type="button" aria-label={showConfirm ? 'Hide password' : 'Show password'} onClick={() => setShowConfirm((value) => !value)} className="absolute inset-y-0 right-0 flex w-9 items-center justify-center text-muted-foreground">{showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}</button>
            </span>
          </label>
        </div>
        <Button type="submit" disabled={pending} className="mt-1 h-11 w-full rounded-xl">{pending ? 'Creating account…' : 'Create owner account'} <ArrowRight size={16} /></Button>
      </form>
      <p aria-live="polite" className="mt-3 min-h-5 text-center text-sm text-muted-foreground">{message}</p>
    </AuthShell>
  );
}
