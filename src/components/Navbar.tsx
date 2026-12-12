import { useEffect, useRef, useState } from 'react';
import { LogIn, LogOut, Menu, X } from 'lucide-react';
import { SiteLogo } from './SiteLogo';

export type NavSectionId = 'what-is-agi' | 'model-3d' | 'comparison-lab' | 'study';

interface NavbarProps {
  isSignedIn: boolean;
  resumeLevel?: number;
  hasResumeProgress?: boolean;
  onSelectSection: (sectionId: NavSectionId) => void;
  onStartStudy?: () => void;
  onSignOut: () => void;
  onOpenAccount: () => void;
}

export function Navbar({
  isSignedIn,
  resumeLevel = 1,
  hasResumeProgress = false,
  onSelectSection,
  onStartStudy,
  onSignOut,
  onOpenAccount,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const headerRef = useRef<HTMLElement>(null);
  const sparkCanvasRef = useRef<HTMLCanvasElement>(null);
  const spawnBurstRef = useRef<((x: number, y: number, count: number) => void) | null>(null);
  const lastTrailEmitRef = useRef(0);

  useEffect(() => {
    const canvas = sparkCanvasRef.current;
    const header = headerRef.current;
    if (!canvas || !header) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    interface Spark {
      x: number;
      y: number;
      vx: number;
      vy: number;
      size: number;
      life: number;
      maxLife: number;
      hue: number;
      isBurst: boolean;
    }

    let width = 0;
    let height = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const syncCanvasSize = () => {
      const rect = header.getBoundingClientRect();
      const nextW = Math.max(1, Math.floor(rect.width));
      const nextH = Math.max(1, Math.floor(rect.height));
      if (nextW === width && nextH === height) return;
      width = nextW;
      height = nextH;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    syncCanvasSize();
    window.addEventListener('resize', syncCanvasSize, { passive: true });

    const sparks: Spark[] = [];

    const createAmbientSpark = (randomProgress = false): Spark => {
      const maxLife = 1.4 + Math.random() * 2.0;
      return {
        x: Math.random() * (width || 1180),
        y: height > 12 ? 6 + Math.random() * (height - 10) : 28,
        vx: (Math.random() - 0.3) * 34,
        vy: -(10 + Math.random() * 22),
        size: 1.1 + Math.random() * 2.0,
        life: randomProgress ? Math.random() * maxLife : 0,
        maxLife,
        hue: 192 + Math.random() * 28,
        isBurst: false,
      };
    };

    for (let i = 0; i < 40; i++) {
      sparks.push(createAmbientSpark(true));
    }

    spawnBurstRef.current = (x: number, y: number, count: number) => {
      for (let i = 0; i < count; i++) {
        if (sparks.length > 90) break;
        const angle = Math.random() * Math.PI * 2;
        const speed = 32 + Math.random() * 72;
        sparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 8,
          size: 1.3 + Math.random() * 2.1,
          life: 0,
          maxLife: 0.4 + Math.random() * 0.55,
          hue: 190 + Math.random() * 32,
          isBurst: true,
        });
      }
    };

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(Math.max((now - lastTime) / 1000, 0.001), 0.05);
      lastTime = now;

      ctx.clearRect(0, 0, width, height);
      ctx.globalCompositeOperation = 'lighter';

      let ambientCount = 0;
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.life += dt;
        if (s.life >= s.maxLife || s.x < -16 || s.x > width + 16 || s.y < -12 || s.y > height + 12) {
          sparks.splice(i, 1);
          continue;
        }
        if (!s.isBurst) ambientCount++;

        s.x += s.vx * dt;
        s.y += s.vy * dt;
        if (s.isBurst) {
          s.vx *= 0.95;
          s.vy *= 0.95;
        }

        const t = s.life / s.maxLife;
        const alpha = Math.sin(t * Math.PI) * (s.isBurst ? 0.95 : 0.88);

        // Soft bright-blue glow aura around spark
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * 3.2, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${s.hue}, 98%, 65%, ${alpha * 0.34})`;
        ctx.fill();

        // Crisp glowing spark streak
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(s.x - s.vx * 0.05, s.y - s.vy * 0.05);
        ctx.strokeStyle = `hsla(${s.hue}, 100%, 84%, ${alpha * 0.92})`;
        ctx.lineWidth = Math.max(1.1, s.size * 0.9);
        ctx.lineCap = 'round';
        ctx.stroke();

        // Brilliant white-cyan spark core
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * 0.8, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(195, 100%, 95%, ${alpha})`;
        ctx.fill();
      }

      while (ambientCount < 40) {
        sparks.push(createAmbientSpark(false));
        ambientCount++;
      }

      ctx.globalCompositeOperation = 'source-over';
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', syncCanvasSize);
      spawnBurstRef.current = null;
    };
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const header = headerRef.current;
    if (!header) return;
    const now = performance.now();
    if (now - lastTrailEmitRef.current > 40) {
      lastTrailEmitRef.current = now;
      const rect = header.getBoundingClientRect();
      spawnBurstRef.current?.(e.clientX - rect.left, e.clientY - rect.top, 3);
    }
  };

  const handleNavClick = (id: NavSectionId, e?: React.MouseEvent<HTMLElement>) => {
    if (e && headerRef.current) {
      const rect = headerRef.current.getBoundingClientRect();
      spawnBurstRef.current?.(e.clientX - rect.left, e.clientY - rect.top, 12);
    }
    onSelectSection(id);
    if (id === 'study') {
      onStartStudy?.();
    }
  };

  return (
    <header
      ref={headerRef}
      onPointerMove={handlePointerMove}
      className="sticky top-0 z-50 overflow-hidden border-b border-sky-400/25 bg-[#090d16]/92 backdrop-blur-md"
    >
      {/* Sparks-Only Toolbar Effect Layer (Strictly Confined Inside Toolbar) */}
      <canvas
        ref={sparkCanvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 h-full w-full"
      />

      <div className="relative z-10 mx-auto flex max-w-[1180px] items-center justify-between gap-6 px-6 py-3.5">
        {/* Zone 1: Site Logo & Brand Wordmark */}
        <a
          href="#"
          className="inline-flex items-center whitespace-nowrap shrink-0 rounded-lg transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-400"
        >
          <SiteLogo size="sm" />
        </a>

        {/* Zone 2 & 3 aligned on the right side */}
        <div className="flex items-center gap-4 sm:ml-auto">
          <a
            href="#study"
            onClick={(e) => handleNavClick('study', e)}
            className="hidden sm:inline-flex min-h-[40px] items-center justify-center rounded-lg bg-sky-400 px-4 py-2 text-sm font-semibold text-slate-950 transition-colors duration-150 hover:bg-sky-300 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300"
          >
            {hasResumeProgress ? `Continue Level ${resumeLevel}` : 'Start Studying'}
          </a>

          {isSignedIn ? (
            <button
              type="button"
              onClick={onSignOut}
              title="Sign out without removing your saved account or progress"
              className="hidden sm:inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-white/15 bg-[#111827] px-3.5 py-2 text-sm font-medium text-slate-200 transition-colors hover:border-rose-400/60 hover:bg-rose-500/15 hover:text-rose-200 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-400"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span>Sign out</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenAccount}
              className="hidden sm:inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-sky-400/40 bg-[#13223b] px-3.5 py-2 text-sm font-medium text-sky-200 transition-colors hover:border-sky-300 hover:bg-sky-400/20 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
            >
              <LogIn className="h-4 w-4" aria-hidden="true" />
              <span>Sign in</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-white/10 bg-[#111827] text-slate-200 transition-colors hover:border-white/25 sm:hidden focus-visible:outline-2 focus-visible:outline-sky-400"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Mobile menu"
          className="relative z-10 border-t border-white/10 bg-[#0d1322] px-6 py-4 sm:hidden"
        >
          <div className="flex flex-col gap-2">
            <a
              href="#study"
              onClick={(e) => {
                setMobileOpen(false);
                handleNavClick('study', e);
              }}
              className="flex min-h-[44px] items-center justify-center rounded-lg bg-sky-400 px-4 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-sky-300"
            >
              {hasResumeProgress ? `Continue Level ${resumeLevel}` : 'Start Studying'}
            </a>
            {isSignedIn ? (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onSignOut();
                }}
                className="flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-white/15 bg-[#111827] px-4 py-2.5 text-sm font-medium text-rose-200 transition-colors hover:border-rose-400/60 hover:bg-rose-500/15"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                <span>Sign out</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenAccount();
                }}
                className="flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-sky-400/40 bg-[#13223b] px-4 py-2.5 text-sm font-medium text-sky-200 transition-colors hover:border-sky-300"
              >
                <LogIn className="h-4 w-4" aria-hidden="true" />
                <span>Sign in</span>
              </button>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
