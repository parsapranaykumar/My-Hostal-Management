import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/features/auth/AuthProvider';
import {
  ArrowRight,
  Bed,
  Building2,
  CheckCircle2,
  CreditCard,
  Moon,
  ReceiptText,
  Sun,
  Wallet,
  Wrench,
} from 'lucide-react';
import { Button } from '@/components/ui/button';

type Theme = 'light' | 'dark';

const features = [
  {
    icon: Building2,
    title: 'Multi-Branch Overview',
    description: 'Switch between business-wide metrics and individual branches in Hyderabad, Bangalore, or Pune.',
    tone: 'primary',
  },
  {
    icon: Bed,
    title: 'Room & Bed Allocation',
    description: 'Track Single, 2-Sharing, 3-Sharing, and 4-Sharing rooms with instant bed transfers and maintenance holds.',
    tone: 'primary',
  },
  {
    icon: ReceiptText,
    title: 'Invoices & UPI Payments',
    description: 'Generate monthly rent invoices, record full or partial UPI/bank payments, and issue receipts.',
    tone: 'primary',
  },
  {
    icon: Wallet,
    title: 'Deposits & Settlements',
    description: 'Hold security deposits, track guest advance credits, and calculate checkout deductions cleanly.',
    tone: 'secondary',
  },
  {
    icon: CreditCard,
    title: 'WhatsApp Rent Reminders',
    description: 'Respect guest WhatsApp consent while sending timely rent reminders before due dates.',
    tone: 'secondary',
  },
  {
    icon: Wrench,
    title: 'Expenses & Staff Payroll',
    description: 'Log electricity, groceries, and maintenance bills alongside cook, warden, and security salaries.',
    tone: 'secondary',
  },
] as const;

const roles = [
  {
    label: 'Owner Portal',
    heading: 'Full Business Control',
    tone: 'primary',
    items: [
      'All branches, rooms, beds, and manager assignments',
      'Expenses, worker salaries, and business-wide reports',
      'Invite-only Branch Manager onboarding',
    ],
    action: 'Open Owner Dashboard',
    message: 'The Owner Dashboard will be available soon.',
  },
  {
    label: 'Branch Manager Portal',
    heading: 'Focused Daily Operations',
    tone: 'secondary',
    items: [
      'Scoped strictly to their assigned branch',
      'Admissions, bed transfers, invoices, and rent collection',
      'No access to other branches or owner-only financials',
    ],
    action: 'Open Manager Dashboard',
    message: 'The Manager Dashboard will be available soon.',
  },
] as const;

function initialTheme(): Theme {
  if (typeof window === 'undefined') return 'light';
  try {
    return window.localStorage.getItem('mhm_theme') === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

function HostelScene({ dark }: { dark: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [playing, setPlaying] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) return;

    type Box = [number, number, number, number, number, number, string, ('lit' | 'glass' | 'solid')?];
    const faces = [
      { ids: [0, 1, 2, 3], normal: [0, 0, -1], light: 0.72 },
      { ids: [4, 5, 6, 7], normal: [0, 0, 1], light: 0.96 },
      { ids: [0, 4, 7, 3], normal: [-1, 0, 0], light: 0.78 },
      { ids: [1, 5, 6, 2], normal: [1, 0, 0], light: 0.86 },
      { ids: [3, 2, 6, 7], normal: [0, 1, 0], light: 1.06 },
      { ids: [0, 1, 5, 4], normal: [0, -1, 0], light: 0.62 },
    ] as const;
    let yaw = -0.62;
    let pitch = 0.42;
    let time = 0;
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let frame = 0;

    const shade = (hex: string, factor: number) => {
      const value = Number.parseInt(hex.slice(1), 16);
      const channels = [(value >> 16) & 255, (value >> 8) & 255, value & 255];
      return `rgb(${channels.map((channel) => Math.round(Math.min(255, channel * factor))).join(',')})`;
    };

    const project = (x: number, y: number, z: number, width: number, height: number, floatY: number) => {
      const cy = Math.cos(yaw);
      const sy = Math.sin(yaw);
      const cp = Math.cos(pitch);
      const sp = Math.sin(pitch);
      const rx = x * cy - z * sy;
      const rz1 = x * sy + z * cy;
      const ry = (y + floatY) * cp - rz1 * sp;
      const rz = (y + floatY) * sp + rz1 * cp;
      const scale = (Math.min(width, height) * 1.45) / (7.2 - rz);
      return { x: width / 2 + rx * scale, y: height * 0.58 - ry * scale, z: rz };
    };

    const makeBoxes = (): Box[] => {
      const wall = dark ? '#2B3230' : '#F3EFE9';
      const trim = dark ? '#1E2524' : '#E2DBD0';
      const plinth = dark ? '#212726' : '#D8D0C5';
      const boxes: Box[] = [
        [0, -0.07, 0, 3.6, 0.14, 3, plinth], [0.45, 0.01, 0.95, 0.7, 0.03, 1, '#164E4A'],
        [-0.45, 1, -0.35, 1.7, 2, 1.2, wall], [-0.45, 2.05, -0.35, 1.78, 0.1, 1.28, '#164E4A'],
        [-0.45, 2.22, -0.35, 1.1, 0.06, 0.75, '#A89B8C'],
        [-1, 1.02, 0.27, 0.1, 2.02, 0.08, '#164E4A'], [-0.45, 1.02, 0.27, 0.1, 2.02, 0.08, '#164E4A'],
        [0.1, 1.02, 0.27, 0.1, 2.02, 0.08, '#164E4A'], [0.65, 0.75, 0.25, 1.25, 1.5, 1.1, trim],
        [0.65, 1.54, 0.25, 1.32, 0.08, 1.16, '#673B63'], [0.45, 0.42, 0.92, 0.85, 0.07, 0.42, '#164E4A'],
        [0.65, 0.52, 0.84, 1.1, 0.06, 0.18, '#A89B8C'], [0.65, 1.02, 0.84, 1.1, 0.06, 0.18, '#A89B8C'],
        [-1.35, 0.18, 0.85, 0.1, 0.36, 0.1, '#6D5B4B'], [-1.35, 0.48, 0.85, 0.42, 0.42, 0.42, dark ? '#276E68' : '#1E6B65'],
        [1.42, 0.16, -0.85, 0.09, 0.32, 0.09, '#6D5B4B'], [1.42, 0.42, -0.85, 0.36, 0.36, 0.36, dark ? '#276E68' : '#1E6B65'],
      ];
      for (let floor = 0; floor < 4; floor += 1) {
        for (let column = 0; column < 3; column += 1) {
          const lit = (floor + column) % 3 !== 0;
          boxes.push([-0.78 + column * 0.42, 0.28 + floor * 0.48, 0.26, 0.24, 0.26, 0.04, lit ? '#FBBF24' : '#80B5B0', lit ? 'lit' : 'glass']);
        }
      }
      for (let floor = 0; floor < 3; floor += 1) {
        for (let column = 0; column < 2; column += 1) {
          const lit = (floor + column) % 2 === 0;
          const color = lit ? '#FBBF24' : '#80B5B0';
          boxes.push([0.36 + column * 0.52, 0.28 + floor * 0.48, 0.81, 0.28, 0.26, 0.04, color, lit ? 'lit' : 'glass']);
          boxes.push([1.28, 0.28 + floor * 0.48, -0.05 + column * 0.52, 0.04, 0.26, 0.28, color, lit ? 'lit' : 'glass']);
        }
      }
      return boxes;
    };

    const render = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.max(300, Math.round(rect.width));
      const height = Math.max(240, Math.round(rect.height));
      if (canvas.width !== width * dpr || canvas.height !== height * dpr) {
        canvas.width = width * dpr;
        canvas.height = height * dpr;
      }
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      const gradient = context.createLinearGradient(0, 0, 0, height);
      gradient.addColorStop(0, dark ? '#161C1B' : '#E8F3F1');
      gradient.addColorStop(1, dark ? '#212726' : '#F3EFE9');
      context.fillStyle = gradient;
      context.fillRect(0, 0, width, height);
      const glow = context.createRadialGradient(width * 0.5, height * 0.52, 10, width * 0.5, height * 0.52, width * 0.45);
      glow.addColorStop(0, dark ? 'rgba(128,181,176,0.12)' : 'rgba(22,78,74,0.10)');
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      context.fillStyle = glow;
      context.fillRect(0, 0, width, height);

      const floatY = playing ? Math.sin(time * 1.4) * 0.045 - 0.65 : -0.65;
      const cy = Math.cos(yaw);
      const sy = Math.sin(yaw);
      const cp = Math.cos(pitch);
      const sp = Math.sin(pitch);
      const painted: { points: ReturnType<typeof project>[]; z: number; color: string }[] = [];
      for (const [cx, cy0, cz, bw, bh, bd, color, kind] of makeBoxes()) {
        const hx = bw / 2;
        const hy = bh / 2;
        const hz = bd / 2;
        const vertices = [
          project(cx - hx, cy0 - hy, cz - hz, width, height, floatY), project(cx + hx, cy0 - hy, cz - hz, width, height, floatY),
          project(cx + hx, cy0 + hy, cz - hz, width, height, floatY), project(cx - hx, cy0 + hy, cz - hz, width, height, floatY),
          project(cx - hx, cy0 - hy, cz + hz, width, height, floatY), project(cx + hx, cy0 - hy, cz + hz, width, height, floatY),
          project(cx + hx, cy0 + hy, cz + hz, width, height, floatY), project(cx - hx, cy0 + hy, cz + hz, width, height, floatY),
        ];
        for (const face of faces) {
          const nz1 = face.normal[0] * sy + face.normal[2] * cy;
          const nz2 = face.normal[1] * sp + nz1 * cp;
          if (nz2 <= -0.05) continue;
          const points = face.ids.map((index) => vertices[index]!);
          const avgZ = points.reduce((sum, point) => sum + point.z, 0) / points.length;
          const pulse = kind === 'lit' ? 0.92 + 0.08 * Math.sin(time * 2.5 + avgZ) : 1;
          painted.push({ points, z: avgZ, color: shade(color, face.light * pulse) });
        }
      }
      painted.sort((a, b) => a.z - b.z);
      for (const face of painted) {
        context.beginPath();
        context.moveTo(face.points[0]!.x, face.points[0]!.y);
        for (const point of face.points.slice(1)) context.lineTo(point.x, point.y);
        context.closePath();
        context.fillStyle = face.color;
        context.fill();
        context.strokeStyle = dark ? 'rgba(255,255,255,0.05)' : 'rgba(24,30,29,0.07)';
        context.lineWidth = 0.6;
        context.stroke();
      }
    };

    const tick = () => {
      if (playing && !dragging) {
        yaw += 0.0055;
        time += 0.016;
      }
      render();
      frame = window.requestAnimationFrame(tick);
    };
    const onPointerDown = (event: PointerEvent) => {
      dragging = true;
      lastX = event.clientX;
      lastY = event.clientY;
      canvas.setPointerCapture(event.pointerId);
    };
    const onPointerMove = (event: PointerEvent) => {
      if (!dragging) return;
      yaw += (event.clientX - lastX) * 0.008;
      pitch = Math.max(0.16, Math.min(0.85, pitch + (event.clientY - lastY) * 0.006));
      lastX = event.clientX;
      lastY = event.clientY;
    };
    const stopDragging = () => { dragging = false; };
    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', stopDragging);
    canvas.addEventListener('pointercancel', stopDragging);
    window.addEventListener('resize', render);
    render();
    frame = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(frame);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', stopDragging);
      canvas.removeEventListener('pointercancel', stopDragging);
      window.removeEventListener('resize', render);
    };
  }, [dark, playing]);

  return (
    <div className="relative overflow-hidden rounded-md border border-outline-variant bg-surface-container">
      <canvas ref={canvasRef} aria-label="Interactive 3D animated hostel building model" className="block h-80 w-full touch-none sm:h-96" />
      <div className="pointer-events-none absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-outline-variant bg-surface-container-low px-2.5 py-1 text-xs shadow-sm">
        <span className="text-primary" aria-hidden="true">◉</span>
        <span>3D Live · Drag to Orbit</span>
      </div>
      <button
        type="button"
        aria-label={playing ? 'Pause 3D rotation' : 'Play 3D rotation'}
        onClick={() => setPlaying((value) => !value)}
        className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full border border-outline-variant bg-surface-container-low px-2.5 py-1 text-xs shadow-sm hover:bg-surface-container"
      >
        <span aria-hidden="true">{playing ? 'Ⅱ' : '▶'}</span>{playing ? 'Pause' : 'Play'}
      </button>
    </div>
  );
}

export function WelcomePage() {
  const navigate = useNavigate();
  const { status, signOut } = useAuth();
  const [theme, setTheme] = useState<Theme>(initialTheme);
  const [notice, setNotice] = useState('');
  const dark = theme === 'dark';

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
  }, [dark]);

  function toggleTheme() {
    const next = dark ? 'light' : 'dark';
    setTheme(next);
    try { window.localStorage.setItem('mhm_theme', next); } catch { /* Storage is optional. */ }
  }

  function showNotice(message: string) {
    setNotice(message);
    window.setTimeout(() => setNotice(''), 3600);
  }

  const noticeButton = (label: string, message: string, className: string, icon = false, route?: string) => (
    <Button type="button" onClick={() => route ? navigate(route) : showNotice(message)} className={className}>
      {label}{icon && <ArrowRight size={18} aria-hidden="true" />}
    </Button>
  );

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-30 border-b border-outline-variant bg-surface-container-low/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <a href="#home" className="flex shrink-0 items-center gap-3" aria-label="My Hostel Management home">
            <span className="flex size-9 items-center justify-center rounded bg-dark-teal text-white">
              <Building2 size={20} aria-hidden="true" />
            </span>
            <span>
              <span className="block font-display text-sm font-semibold leading-tight sm:text-base">My Hostel Management</span>
              <span className="hidden text-xs text-on-surface-variant sm:block">Hostel, PG &amp; Co-Living SaaS</span>
            </span>
          </a>
          <nav aria-label="Primary" className="hidden items-center gap-7 text-sm text-on-surface-variant md:flex">
            <a href="#features" className="hover:text-foreground">Features</a>
            <a href="#roles" className="hover:text-foreground">Roles</a>
            <a href="#workflow" className="hover:text-foreground">How It Works</a>
          </nav>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={toggleTheme} aria-label={`Switch to ${dark ? 'light' : 'dark'} theme`} className="h-9 gap-1.5 rounded-full px-2.5 sm:px-3">
              {dark ? <Sun size={17} aria-hidden="true" /> : <Moon size={17} aria-hidden="true" />}
              <span className="hidden sm:inline">{dark ? 'Light' : 'Dark'}</span>
            </Button>
            {status === 'authenticated' ? (
              <Button variant="outline" size="sm" onClick={() => { void signOut().catch(() => showNotice('Unable to sign out right now. Please try again.')); }} className="h-9 rounded-full px-4">Sign out</Button>
            ) : (
              <>
                <Button variant="outline" size="sm" onClick={() => navigate('/sign-in')} className="h-9 rounded-full px-4">Login</Button>
                {noticeButton('Get Started', '', 'h-9 rounded-full bg-primary px-4 text-primary-foreground hover:opacity-90', false, '/sign-up')}
              </>
            )}
          </div>
        </div>
      </header>

      <main id="home">
        <section className="mx-auto grid max-w-[1280px] grid-cols-1 items-center gap-6 px-4 py-8 sm:px-6 sm:py-10 lg:grid-cols-12 lg:gap-6 lg:px-8 lg:py-16">
          <div className="flex flex-col gap-4 lg:col-span-6 lg:gap-5">
            <div className="inline-flex w-fit items-center gap-2 rounded-full bg-primary-container px-3 py-1.5 text-xs font-medium text-on-primary-container">
              <CheckCircle2 size={15} aria-hidden="true" /> Built for Hostels, PGs &amp; Co-Living in India
            </div>
            <h1 className="max-w-xl font-display text-[28px] font-semibold leading-[1.22] tracking-tight sm:text-4xl lg:text-4xl">
              Manage your hostel operations in one place.
            </h1>
            <p className="max-w-xl text-[15px] leading-6 text-on-surface-variant">
              Track beds across branches, automate monthly rent invoices, collect UPI payments, settle security deposits, and empower branch managers with role-based controls.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              {noticeButton('Create Owner Account', '', 'h-11 gap-2 rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground hover:opacity-90', true, '/sign-up')}
              {noticeButton('Preview Owner Dashboard', 'The Owner Dashboard will be available soon.', 'h-11 gap-2 rounded-full border border-outline bg-surface-container-low px-5 text-sm font-medium hover:bg-surface-container')}
            </div>
            <div className="grid grid-cols-3 gap-3 border-t border-outline-variant pt-4">
              <div><p className="font-display text-xl font-semibold text-primary">4</p><p className="text-xs leading-4 text-on-surface-variant">Branches Supported</p></div>
              <div><p className="font-display text-xl font-semibold text-primary">89.1%</p><p className="text-xs leading-4 text-on-surface-variant">Avg Bed Occupancy</p></div>
              <div><p className="font-display text-xl font-semibold text-primary">₹21.45L</p><p className="text-xs leading-4 text-on-surface-variant">Monthly Rent Tracked</p></div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-md border border-outline-variant bg-surface-container-low p-3 shadow-md">
              <HostelScene dark={dark} />
              <div className="mt-3 grid grid-cols-3 gap-2">
                <div className="rounded bg-surface-container p-2"><p className="text-[11px] leading-4 text-on-surface-variant">Occupied Beds</p><p className="font-display text-sm font-semibold tabular-nums">278 / 312</p></div>
                <div className="rounded bg-surface-container p-2"><p className="text-[11px] leading-4 text-on-surface-variant">Pending Rent</p><p className="font-display text-sm font-semibold tabular-nums text-on-warning-container">₹2,18,500</p></div>
                <div className="rounded bg-surface-container p-2"><p className="text-[11px] leading-4 text-on-surface-variant">UPI &amp; Bank</p><p className="font-display text-sm font-semibold tabular-nums text-on-success-container">92% On-Time</p></div>
              </div>
            </div>
          </div>
        </section>

        <section id="features" className="border-y border-outline-variant bg-surface-container py-8 sm:py-10 lg:py-16">
          <div className="mx-auto flex max-w-[1280px] flex-col gap-6 px-4 sm:px-6 lg:gap-8 lg:px-8">
            <div className="max-w-2xl">
              <h2 className="font-display text-2xl font-semibold tracking-tight sm:text-[28px]">Everything needed to run a modern PG or hostel</h2>
              <p className="mt-2 text-sm leading-5 text-on-surface-variant">Designed around daily Indian hostel workflows—from guest admission and bed transfers to GST-ready invoices and WhatsApp reminders.</p>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {features.map(({ icon: Icon, title, description, tone }) => (
                <article key={title} className="flex flex-col gap-2 rounded border border-outline-variant bg-surface-container-low p-5 shadow-sm sm:p-6">
                  <div className={`flex size-10 items-center justify-center rounded ${tone === 'primary' ? 'bg-primary-container text-on-primary-container' : 'bg-secondary-container text-on-secondary-container'}`}>
                    <Icon size={21} aria-hidden="true" />
                  </div>
                  <h3 className="font-display text-lg font-semibold">{title}</h3>
                  <p className="text-sm leading-5 text-on-surface-variant">{description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="roles" className="mx-auto flex max-w-[1280px] flex-col gap-6 px-4 py-8 sm:px-6 sm:py-10 lg:gap-8 lg:px-8 lg:py-16">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl font-semibold tracking-tight sm:text-[28px]">Clear separation for Owners and Branch Managers</h2>
            <p className="mt-2 text-sm leading-5 text-on-surface-variant">Owners get business-wide financial visibility. Invited Branch Managers see only their assigned branch operations. Guests never need a login.</p>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:gap-6">
            {roles.map((role) => (
              <article key={role.label} className="flex flex-col justify-between gap-6 rounded border border-outline-variant bg-surface-container-low p-5 shadow-sm sm:p-6">
                <div className="flex flex-col gap-2">
                  <span className={`w-fit rounded-full px-3 py-1 text-xs font-medium ${role.tone === 'primary' ? 'bg-primary-container text-on-primary-container' : 'bg-secondary-container text-on-secondary-container'}`}>{role.label}</span>
                  <h3 className="font-display text-xl font-semibold">{role.heading}</h3>
                  <ul className="mt-1 flex flex-col gap-2 text-sm leading-5 text-on-surface-variant">
                    {role.items.map((item) => <li key={item} className="flex items-start gap-2"><CheckCircle2 size={18} className={`mt-0.5 shrink-0 ${role.tone === 'primary' ? 'text-primary' : 'text-secondary'}`} aria-hidden="true" />{item}</li>)}
                  </ul>
                </div>
                {noticeButton(role.action, role.message, role.tone === 'primary' ? 'h-10 w-fit gap-2 rounded-full bg-primary px-5 text-sm text-primary-foreground hover:opacity-90' : 'h-10 w-fit gap-2 rounded-full border border-outline px-5 text-sm hover:bg-surface-container', true)}
              </article>
            ))}
          </div>
        </section>

        <section id="workflow" className="mx-auto max-w-[1280px] px-4 pb-8 sm:px-6 sm:pb-10 lg:px-8 lg:pb-16">
          <div className="flex flex-col items-start justify-between gap-6 rounded-md bg-primary-container p-5 text-on-primary-container sm:p-7 lg:flex-row lg:items-center lg:p-12">
            <div className="max-w-xl">
              <h2 className="font-display text-2xl font-semibold tracking-tight sm:text-[28px]">Ready to simplify your hostel operations?</h2>
              <p className="mt-2 text-sm leading-5">Start with your Owner account or sign in to explore the interactive prototype.</p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Button onClick={() => navigate('/sign-in')} className="h-10 rounded-full bg-surface-container-low px-5 text-sm text-foreground hover:bg-surface-container">Sign In</Button>
              <Button onClick={() => navigate('/sign-up')} className="h-10 rounded-full bg-dark-teal px-5 text-sm text-white hover:opacity-90">Create Account</Button>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-outline-variant py-6">
        <div className="mx-auto flex max-w-[1280px] flex-col items-center justify-between gap-3 px-4 text-center text-xs text-on-surface-variant sm:flex-row sm:px-6 sm:text-left lg:px-8">
          <p>My Hostel Management · Built for Indian Hostels, PGs &amp; Co-Living</p>
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
            {['Login', 'Owner Signup', 'Manager Invite', 'Forgot Password'].map((label) => <button key={label} type="button" onClick={() => label === 'Login' ? navigate('/sign-in') : label === 'Owner Signup' ? navigate('/sign-up') : showNotice(`${label} will be available soon.`)} className="hover:text-foreground">{label}</button>)}
          </div>
        </div>
      </footer>

      <div aria-live="polite" className="pointer-events-none fixed bottom-4 left-1/2 z-50 -translate-x-1/2">
        {notice && <p className="rounded-full bg-foreground px-4 py-2 text-sm text-background shadow-lg">{notice}</p>}
      </div>
    </div>
  );
}
