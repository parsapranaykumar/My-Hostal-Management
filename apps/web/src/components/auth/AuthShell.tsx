import type { ReactNode } from 'react';
import { ArrowRight, Building2, Moon, Sun } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';

interface AuthShellProps {
  eyebrow: string;
  heading: string;
  description: string;
  alternateText: string;
  alternateAction: string;
  alternateHref: string;
  children: ReactNode;
}
function getStoredTheme() {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem('mhm_theme') === 'dark';
  } catch {
    return false;
  }
}

function HostelArtwork() {
  return (
    <svg viewBox="0 0 600 370" role="img" aria-labelledby="auth-hostel-title" className="h-auto w-full">
      <title id="auth-hostel-title">A modern, welcoming hostel building</title>
      <defs>
        <linearGradient id="auth-art-bg" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#e2efec" />
          <stop offset="1" stopColor="#f2e9e1" />
        </linearGradient>
        <linearGradient id="auth-art-wall" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#fffdf8" />
          <stop offset="1" stopColor="#dfd5c9" />
        </linearGradient>
      </defs>
      <rect width="600" height="370" rx="24" fill="url(#auth-art-bg)" />
      <circle cx="489" cy="76" r="35" fill="#fff9e9" />
      <path d="M0 272c92-38 153-11 230-22 109-15 232-19 370 20v100H0z" fill="#c8dcd1" />
      <path d="m153 119 148-69 151 69v177H153z" fill="url(#auth-art-wall)" />
      <path d="m301 50 151 69-149 72-150-72z" fill="#164e4a" />
      <path d="m180 122 121-56 121 56-119 58z" fill="#24655f" />
      <path d="m153 123 148 71v12l-148-70z" fill="#673b63" />
      <path d="m301 194 151-75v12l-151 75z" fill="#673b63" />
      <path d="m157 218 144 69v30l-144-70z" fill="#eee8df" />
      <path d="m301 287 147-73v30l-147 73z" fill="#f5f0e8" />
      <g stroke="#d3c9bc" strokeWidth="4">
        <path d="m184 150 36 18v37l-36-18z" fill="#8ab4ac" />
        <path d="m240 177 36 18v37l-36-18z" fill="#f4c87e" />
        <path d="m184 219 36 18v36l-36-18z" fill="#f4c87e" />
        <path d="m240 247 36 18v36l-36-18z" fill="#8ab4ac" />
        <path d="m327 167 35-17v36l-35 18z" fill="#f4c87e" />
        <path d="m388 137 35-17v36l-35 18z" fill="#8ab4ac" />
        <path d="m327 235 35-17v36l-35 18z" fill="#8ab4ac" />
        <path d="m388 205 35-17v36l-35 18z" fill="#f4c87e" />
      </g>
      <path d="m280 269 42 20v70l-42-21z" fill="#673b63" />
      <path d="m301 280 21 9v70l-21-10z" fill="#dcc19b" />
      <g fill="#37756c">
        <circle cx="106" cy="251" r="27" /><circle cx="82" cy="270" r="21" /><circle cx="123" cy="278" r="23" />
        <circle cx="494" cy="245" r="26" /><circle cx="518" cy="267" r="20" /><circle cx="479" cy="276" r="21" />
      </g>
      <g fill="#6f5948"><path d="M102 266h10v43h-10z" /><path d="M490 264h10v45h-10z" /></g>
      <path d="M64 318c124-23 353-23 469 1" fill="none" stroke="#fff" strokeOpacity=".7" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export function AuthShell({
  eyebrow,
  heading,
  description,
  alternateText,
  alternateAction,
  alternateHref,
  children,
}: AuthShellProps) {
  const [dark, setDark] = useState(getStoredTheme);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
  }, [dark]);

  function toggleTheme() {
    const next = !dark;
    setDark(next);
    try {
      window.localStorage.setItem('mhm_theme', next ? 'dark' : 'light');
    } catch {
      // Theme switching still works for the current session when storage is unavailable.
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground lg:grid lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
      <aside className="relative isolate flex min-h-[250px] flex-col overflow-hidden bg-dark-teal px-5 py-5 text-white sm:min-h-[290px] sm:px-8 lg:min-h-screen lg:px-10 lg:py-8 xl:px-14">
        <div className="pointer-events-none absolute -right-28 -top-32 -z-10 size-96 rounded-full border border-white/10" aria-hidden="true" />
        <div className="pointer-events-none absolute -bottom-40 -left-40 -z-10 size-[26rem] rounded-full bg-plum/30 blur-3xl" aria-hidden="true" />
        <Link to="/" className="flex w-fit items-center gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white" aria-label="My Hostel Management home">
          <span className="flex size-10 items-center justify-center rounded-xl bg-white/10 ring-1 ring-white/15">
            <Building2 size={21} aria-hidden="true" />
          </span>
          <span className="font-display text-sm font-semibold leading-tight sm:text-base">My Hostel Management</span>
        </Link>

        <div className="relative z-10 mt-8 max-w-xl sm:mt-9 lg:mt-16">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/65">{eyebrow}</p>
          <h2 className="mt-3 max-w-lg font-display text-[1.75rem] font-semibold leading-tight tracking-[-0.025em] sm:text-3xl lg:text-[2.5rem]">
            {heading}
          </h2>
          <p className="mt-3 max-w-md text-sm leading-6 text-white/75 sm:text-base sm:leading-7">{description}</p>
        </div>

        <div className="relative mt-6 hidden w-full max-w-xl self-center sm:block lg:mt-auto lg:pt-10">
          <div className="overflow-hidden rounded-[1.5rem] border border-white/20 p-2 shadow-2xl shadow-black/15">
            <HostelArtwork />
          </div>
          <div className="absolute -bottom-4 right-4 flex items-center gap-3 rounded-2xl border border-white/50 bg-surface-container-low px-4 py-3 text-foreground shadow-lg sm:right-8">
            <span className="flex size-9 items-center justify-center rounded-xl bg-primary-container text-primary">
              <Building2 size={18} aria-hidden="true" />
            </span>
            <span>
              <span className="block text-sm font-semibold">A place to feel at home</span>
              <span className="mt-0.5 block text-xs text-on-surface-variant">Built for everyday hostel life</span>
            </span>
          </div>
        </div>
        <p className="mt-auto hidden pt-8 text-xs text-white/55 lg:block">Thoughtful tools for the people who make a hostel feel like home.</p>
      </aside>

      <main className="flex min-h-[calc(100vh-250px)] flex-col px-5 py-4 sm:min-h-[calc(100vh-290px)] sm:px-8 lg:min-h-screen lg:px-10 xl:px-14">
        <header className="flex items-center justify-between gap-3">
          <Link to="/" className="inline-flex items-center gap-1.5 rounded-full px-2 py-2 text-sm text-on-surface-variant hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            Home <ArrowRight size={15} className="rotate-180" aria-hidden="true" />
          </Link>
          <div className="flex items-center gap-2">
            <p className="hidden text-sm text-on-surface-variant sm:block">{alternateText}</p>
            <Link to={alternateHref} className="text-sm font-semibold text-primary hover:underline hover:underline-offset-4">{alternateAction}</Link>
            <Button variant="ghost" size="sm" onClick={toggleTheme} aria-label={`Switch to ${dark ? 'light' : 'dark'} theme`} className="ml-1 size-9 rounded-full p-0 text-on-surface-variant">
              {dark ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
            </Button>
          </div>
        </header>

        <div className="flex flex-1 items-center justify-center py-8 sm:py-10 lg:py-12">
          <div className="w-full max-w-md">{children}</div>
        </div>
        <footer className="pb-2 text-center text-xs text-on-surface-variant lg:pb-5">Secure access for your hostel team</footer>
      </main>
    </div>
  );
}

export function GoogleMark() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" className="size-[18px]">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.25 5.46-4.72 7.14l7.62 5.91c4.45-4.12 7.14-10.2 7.14-17.52Z" />
      <path fill="#FBBC05" d="M10.53 28.59a14.4 14.4 0 0 1 0-9.18l-7.98-6.19a23.94 23.94 0 0 0 0 21.56l7.98-6.19Z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.9-5.79l-7.62-5.91c-2.12 1.43-4.84 2.28-8.28 2.28-6.26 0-11.57-4.22-13.46-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z" />
    </svg>
  );
}
