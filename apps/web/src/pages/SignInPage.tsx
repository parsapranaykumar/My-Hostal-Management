import { useState, type FormEvent } from 'react';
import { Eye, EyeOff, LockKeyhole } from 'lucide-react';
import { AuthApiError } from '@/features/auth/auth.errors';
import { useAuth } from '@/features/auth/AuthProvider';
import { AuthShell, GoogleMark } from '@/components/auth/AuthShell';
import { Button } from '@/components/ui/button';

export function SignInPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState('');
  const [pending, setPending] = useState(false);
  const { signIn } = useAuth();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setMessage('');
    setPending(true);
    try {
      await signIn(String(form.get('email')), String(form.get('password')));
      setMessage('Signed in successfully.');
    } catch (error) {
      setMessage(error instanceof AuthApiError ? error.message : 'Unable to sign in right now. Please try again.');
    } finally {
      setPending(false);
    }
  }

  return (
    <AuthShell
      eyebrow="Welcome back"
      heading="Your hostel, all in one place."
      description="Sign in to stay connected with the people and place you call home."
      alternateText="New to My Hostel Management?"
      alternateAction="Create account"
      alternateHref="/sign-up"
    >
      <div className="mb-7">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">Member access</p>
        <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight">Sign in</h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">Enter your account details to continue.</p>
      </div>

      <Button type="button" variant="outline" className="h-11 w-full rounded-xl bg-card" onClick={() => setMessage('Google Sign-In is coming soon.')}>
        <GoogleMark /> Continue with Google
      </Button>
      <div className="my-6 flex items-center gap-4 text-xs text-muted-foreground"><span className="h-px flex-1 bg-border" />or sign in with email<span className="h-px flex-1 bg-border" /></div>

      <form onSubmit={submit} className="space-y-4">
        <label className="block text-sm font-medium" htmlFor="signin-email">Email address
          <input id="signin-email" name="email" type="email" autoComplete="username" required placeholder="you@example.com" className="mt-2 h-11 w-full rounded-xl border border-input bg-card px-3.5 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-ring" />
        </label>
        <div>
          <div className="flex items-center justify-between gap-3">
            <label className="text-sm font-medium" htmlFor="signin-password">Password</label>
            <button type="button" className="text-xs font-semibold text-primary hover:underline" onClick={() => setMessage('Password recovery is not connected yet.')}>Forgot password?</button>
          </div>
          <div className="relative mt-2">
            <input id="signin-password" name="password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" required placeholder="Enter your password" className="h-11 w-full rounded-xl border border-input bg-card px-3.5 pr-11 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-ring" />
            <button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword((value) => !value)} className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-muted-foreground"><span className="sr-only">Toggle password visibility</span>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button>
          </div>
        </div>
        <Button type="submit" disabled={pending} className="h-11 w-full rounded-xl">{pending ? 'Signing in…' : 'Sign in'} <LockKeyhole size={16} /></Button>
      </form>
      <p aria-live="polite" className="mt-4 min-h-5 text-center text-sm text-muted-foreground">{message}</p>
    </AuthShell>
  );
}
