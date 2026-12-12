import { useEffect, useState } from 'react';
import { Eye, Sparkles, UserCheck, Users } from 'lucide-react';

interface RecentVisitor {
  id: string;
  displayName: string;
  isSignedIn: boolean;
  courseTitle: string | null;
  photoDataUrl?: string | null;
  views: number;
  isActiveNow: boolean;
  lastSeenAt: number;
}

interface ViewsSummary {
  totalViews: number;
  uniqueVisitorsCount: number;
  activeNowCount: number;
  namedLearnersCount: number;
  recentUsers: RecentVisitor[];
}

interface SiteViewsBarProps {
  learnerName: string;
  courseTitle: string;
  profilePhoto?: string;
}

const VISITOR_ID_KEY = 'agi_guide_visitor_id';
const SESSION_HIT_KEY = 'agi_guide_session_hit';

let initialSessionHitQueued = false;

function getOrCreateVisitorId(): string {
  try {
    const existing = window.localStorage.getItem(VISITOR_ID_KEY);
    if (existing && existing.length >= 6) {
      return existing;
    }
    const generated =
      typeof window.crypto?.randomUUID === 'function'
        ? `v_${window.crypto.randomUUID().replace(/-/g, '')}`
        : `v_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
    window.localStorage.setItem(VISITOR_ID_KEY, generated);
    return generated;
  } catch {
    return `v_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
  }
}

function consumeSessionHitFlag(): boolean {
  if (initialSessionHitQueued) return false;
  try {
    if (window.sessionStorage.getItem(SESSION_HIT_KEY)) {
      initialSessionHitQueued = true;
      return false;
    }
    window.sessionStorage.setItem(SESSION_HIT_KEY, '1');
    initialSessionHitQueued = true;
    return true;
  } catch {
    initialSessionHitQueued = true;
    return true;
  }
}

function formatLastSeen(timestamp: number): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
  if (diffSec < 60) return 'Just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  return `${diffDay}d ago`;
}

export function SiteViewsBar({ learnerName, courseTitle, profilePhoto }: SiteViewsBarProps) {
  const [visitorId] = useState<string>(() => getOrCreateVisitorId());
  const [summary, setSummary] = useState<ViewsSummary | null>(null);
  const [isLoaded, setIsLoaded] = useState<boolean>(false);

  useEffect(() => {
    let isMounted = true;
    const shouldCountView = consumeSessionHitFlag();

    const recordHit = async (countView: boolean) => {
      try {
        const res = await fetch('/api/views/hit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            visitorId,
            learnerName: learnerName.trim() || null,
            courseTitle: learnerName.trim() ? courseTitle.trim() || null : null,
            photoDataUrl: learnerName.trim() ? profilePhoto ?? null : null,
            countView,
          }),
        });
        if (!res.ok) return;
        const data = (await res.json()) as ViewsSummary;
        if (isMounted) {
          setSummary(data);
          setIsLoaded(true);
        }
      } catch {
        // Fallback: try reading existing summary if POST fails transiently
        try {
          const fallback = await fetch('/api/views');
          if (!fallback.ok) return;
          const data = (await fallback.json()) as ViewsSummary;
          if (isMounted) {
            setSummary(data);
            setIsLoaded(true);
          }
        } catch {
          if (isMounted) setIsLoaded(true);
        }
      }
    };

    void recordHit(shouldCountView);

    const intervalId = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        void recordHit(false);
      }
    }, 30_000);

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        void recordHit(false);
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      isMounted = false;
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [visitorId, learnerName, courseTitle, profilePhoto]);

  return (
    <section aria-label="Site Views and Active Visitors" className="mx-auto max-w-[1180px] px-6 pt-5">
      <div className="blue-backlight-card rounded-2xl border border-sky-400/35 bg-[#0d1629] p-5 sm:p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-xs font-semibold text-sky-400">Live Usage</p>
            <h2 className="mt-1 font-display text-lg font-bold text-slate-50 sm:text-xl">
              Site Views &amp; Who Is Using This Site
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Real page views, unique visitors, and signed-in learners exploring the AGI portal.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-sky-400/30 bg-[#0b1120] px-4 py-3">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-sky-300">
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Total Views</span>
              </div>
              <p className="mt-1 font-display text-xl font-bold text-slate-50">
                {summary ? summary.totalViews.toLocaleString() : isLoaded ? '0' : '—'}
              </p>
            </div>

            <div className="rounded-xl border border-sky-400/30 bg-[#0b1120] px-4 py-3">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-sky-300">
                <Users className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Visitors</span>
              </div>
              <p className="mt-1 font-display text-xl font-bold text-slate-50">
                {summary ? summary.uniqueVisitorsCount.toLocaleString() : isLoaded ? '0' : '—'}
              </p>
            </div>

            <div className="rounded-xl border border-sky-400/30 bg-[#0b1120] px-4 py-3">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-emerald-300">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Active Now</span>
              </div>
              <p className="mt-1 font-display text-xl font-bold text-slate-50">
                {summary ? summary.activeNowCount.toLocaleString() : isLoaded ? '0' : '—'}
              </p>
            </div>

            <div className="rounded-xl border border-sky-400/30 bg-[#0b1120] px-4 py-3">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-sky-300">
                <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Named Users</span>
              </div>
              <p className="mt-1 font-display text-xl font-bold text-slate-50">
                {summary ? summary.namedLearnersCount.toLocaleString() : isLoaded ? '0' : '—'}
              </p>
            </div>
          </div>
        </div>

        {/* Who is actually using this site */}
        <div className="mt-5 border-t border-white/10 pt-4">
          <p className="text-xs font-semibold text-slate-300">Recent &amp; Active Visitors</p>
          {summary && summary.recentUsers.length > 0 ? (
            <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {summary.recentUsers.map((user) => {
                const isCurrentDevice = user.id === visitorId;
                const avatarSrc =
                  user.photoDataUrl || (isCurrentDevice ? profilePhoto : undefined);
                return (
                  <div
                    key={user.id}
                    className={`flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 ${
                      isCurrentDevice
                        ? 'border-sky-400/50 bg-[#13223b]'
                        : 'border-white/10 bg-[#0b1120]'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full text-xs font-bold uppercase ${
                          avatarSrc
                            ? 'border-2 border-sky-400/70 bg-[#0d1629]'
                            : user.isSignedIn
                              ? 'bg-sky-500/20 text-sky-300 border border-sky-400/40'
                              : 'bg-slate-800 text-slate-300 border border-white/10'
                        }`}
                      >
                        {avatarSrc ? (
                          <img
                            src={avatarSrc}
                            alt={`${user.displayName} profile`}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          user.displayName.slice(0, 1)
                        )}
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <p className="truncate text-xs font-semibold text-slate-100">
                            {user.displayName}
                          </p>
                          {isCurrentDevice && (
                            <span className="text-[10px] font-semibold text-sky-300">(You)</span>
                          )}
                        </div>
                        <p className="truncate text-[11px] text-slate-400">
                          {user.courseTitle ? user.courseTitle : 'Browsing portal'}
                        </p>
                      </div>
                    </div>

                    <div className="shrink-0 text-right">
                      <p className="text-[11px] font-semibold text-sky-200">
                        {user.views} {user.views === 1 ? 'view' : 'views'}
                      </p>
                      <p
                        className={`text-[10px] font-medium ${
                          user.isActiveNow ? 'text-emerald-300' : 'text-slate-400'
                        }`}
                      >
                        {user.isActiveNow ? 'Using now' : formatLastSeen(user.lastSeenAt)}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="mt-2 text-xs text-slate-400">
              {isLoaded
                ? 'Views will appear here as visitors open and use the site.'
                : 'Loading site usage...'}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
