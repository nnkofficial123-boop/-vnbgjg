import { ArrowRight, Lock, LogOut, Pencil } from 'lucide-react';
import { CourseOfStudy } from '../data/agiCurriculum';
import { Hero3DStage } from './agi3d/Hero3DStage';

interface HeroProps {
  learnerName: string;
  profilePhoto?: string;
  activeCourse: CourseOfStudy;
  isSignedIn: boolean;
  resumeLevel?: number;
  hasResumeProgress?: boolean;
  onEditSetup: () => void;
  onEditProfile?: () => void;
  onSignOut: () => void;
  onStartStudy?: () => void;
}

export function Hero({
  learnerName,
  profilePhoto,
  activeCourse,
  isSignedIn,
  resumeLevel = 1,
  hasResumeProgress = false,
  onEditSetup,
  onEditProfile,
  onSignOut,
  onStartStudy,
}: HeroProps) {
  return (
    <section className="border-b border-white/10 py-14 lg:py-20">
      <div className="mx-auto max-w-[1180px] px-6">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Primary Editorial Column */}
          <div className="flex flex-col justify-center lg:col-span-7">
            <div className="mb-5 space-y-2">
              <div className="flex items-center gap-3.5">
                {isSignedIn && profilePhoto && (
                  <button
                    type="button"
                    onClick={onEditProfile ?? onEditSetup}
                    title="Edit name & profile picture"
                    className="h-11 w-11 shrink-0 overflow-hidden rounded-full border-2 border-sky-400/70 shadow-[0_0_16px_rgba(56,189,248,0.4)] transition-transform hover:scale-105"
                  >
                    <img
                      src={profilePhoto}
                      alt={`${learnerName || 'Learner'} profile`}
                      className="h-full w-full object-cover"
                    />
                  </button>
                )}
                <p className="font-display text-2xl font-extrabold tracking-tight text-sky-300 sm:text-3xl drop-shadow-[0_0_14px_rgba(56,189,248,0.45)]">
                  {isSignedIn && learnerName ? `Welcome, ${learnerName}` : 'Welcome, Guest'}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 text-xs font-medium tracking-wide text-sky-400">
                <span className="inline-flex items-center gap-1 text-slate-300">
                  {isSignedIn && <Lock className="h-3 w-3 text-sky-400" aria-hidden="true" />}
                  <span>
                    Course: {activeCourse.title}
                    {isSignedIn ? ' (Saved 1x)' : ''}
                  </span>
                </span>
                {isSignedIn && (
                  <>
                    <span aria-hidden="true" className="text-slate-600">·</span>
                    <button
                      type="button"
                      onClick={onEditProfile ?? onEditSetup}
                      className="inline-flex items-center gap-1 text-sky-300 underline decoration-sky-500/50 underline-offset-4 transition-colors hover:text-sky-200 hover:decoration-sky-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
                    >
                      <Pencil className="h-3 w-3" aria-hidden="true" />
                      <span>Edit name &amp; photo</span>
                    </button>
                  </>
                )}
                <span aria-hidden="true" className="text-slate-600">·</span>
                <button
                  type="button"
                  onClick={onEditSetup}
                  className="text-slate-300 underline decoration-slate-600 underline-offset-4 transition-colors hover:text-sky-300 hover:decoration-sky-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
                >
                  {isSignedIn ? 'Switch account' : 'Sign in / One-time setup'}
                </button>
                {isSignedIn && (
                  <>
                    <span aria-hidden="true" className="text-slate-600">·</span>
                    <button
                      type="button"
                      onClick={onSignOut}
                      title="Sign out without removing your saved account or progress"
                      className="inline-flex items-center gap-1.5 text-slate-300 underline decoration-slate-600 underline-offset-4 transition-colors hover:text-rose-300 hover:decoration-rose-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-400"
                    >
                      <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Sign out</span>
                    </button>
                  </>
                )}
              </div>
            </div>

            <h1 className="max-w-2xl font-display text-[clamp(2.25rem,4.2vw,3.5rem)] font-bold leading-[1.12] text-slate-50 [text-wrap:balance]">
              Artificial General Intelligence
            </h1>

            <p className="mt-5 max-w-[62ch] text-base leading-relaxed text-slate-300 sm:text-lg">
              {activeCourse.description}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href="#study"
                onClick={() => onStartStudy?.()}
                className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-sky-400 px-6 py-3 text-sm font-semibold text-slate-950 transition-colors duration-150 hover:bg-sky-300 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300"
              >
                {hasResumeProgress ? `Continue Level ${resumeLevel}` : 'Study Level 1'}
              </a>
              <a
                href="#model-3d"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-white/15 bg-[#111827] px-5 py-3 text-sm font-medium text-slate-100 transition-colors duration-150 hover:border-sky-400/50 hover:bg-[#172033] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
              >
                <span>Explore 3D Model</span>
                <ArrowRight className="h-4 w-4 text-sky-400" aria-hidden="true" />
              </a>
            </div>

            {/* Clean Hairline Guide Overview Strip */}
            <div className="mt-10 grid grid-cols-3 gap-6 border-t border-white/10 pt-6">
              <div>
                <p className="font-mono text-xl font-semibold tabular-nums text-slate-100">05</p>
                <p className="mt-0.5 text-xs text-slate-400">Game Study Levels</p>
              </div>
              <div>
                <p className="font-mono text-xl font-semibold tabular-nums text-slate-100">05</p>
                <p className="mt-0.5 text-xs text-slate-400">3D Model Experiences</p>
              </div>
              <div>
                <p className="font-mono text-xl font-semibold tabular-nums text-slate-100">04</p>
                <p className="mt-0.5 text-xs text-slate-400">Live 3D Comparisons</p>
              </div>
            </div>
          </div>

          {/* Balanced Live 3D Visual Focal Column */}
          <div className="relative lg:col-span-5">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-4 -z-10 rounded-2xl opacity-85 blur-2xl"
              style={{
                background:
                  'radial-gradient(circle at center, rgba(56,189,248,0.6) 0%, rgba(37,99,235,0.32) 55%, rgba(9,13,22,0) 80%)',
              }}
            />
            <Hero3DStage />
          </div>
        </div>
      </div>
    </section>
  );
}
