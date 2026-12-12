import { ArrowRight, CheckCircle2, Clock, Compass, Lock, Sparkles } from 'lucide-react';
import { CourseOfStudy } from '../data/agiCurriculum';
import { AGI_GAME_LEVELS } from '../data/agiGameLevels';
import { getResumePosition, SavedGameProgress } from '../utils/accountStorage';

interface QuickStudyPlanSectionProps {
  learnerName: string;
  activeCourse: CourseOfStudy;
  progress: SavedGameProgress;
  onStartOrResume: (levelNumber?: number) => void;
}

export function QuickStudyPlanSection({
  learnerName,
  activeCourse,
  progress,
  onStartOrResume,
}: QuickStudyPlanSectionProps) {
  const resume = getResumePosition(progress);
  const completedCount = Object.keys(progress.levelStars).length;
  const totalStars = AGI_GAME_LEVELS.reduce(
    (sum, lvl) => sum + (progress.levelStars[lvl.levelNumber] ?? 0),
    0
  );
  const maxStars = AGI_GAME_LEVELS.length * 3;
  const percentDone = Math.round((completedCount / AGI_GAME_LEVELS.length) * 100);

  return (
    <section
      id="study-plan"
      aria-label="Fast Studying Plan"
      className="border-b border-white/10 py-10 lg:py-12"
    >
      <div className="mx-auto max-w-[1180px] px-6">
        <div className="blue-backlight-strong rounded-2xl border border-sky-400/40 bg-[#0d1629] p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-5">
            <div className="max-w-2xl">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-sky-400">
                <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Fast Studying Plan · {activeCourse.title}</span>
              </div>
              <h2 className="mt-1.5 font-display text-2xl font-bold text-slate-50 sm:text-3xl">
                {learnerName ? `${learnerName}'s Studying Plan` : 'Your Studying Plan'}
              </h2>
              <p className="mt-1.5 text-sm text-slate-300">
                {activeCourse.description}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-slate-400">
                <span className="inline-flex items-center gap-1.5 text-sky-300">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{activeCourse.estimatedTime}</span>
                </span>
                <span>·</span>
                <span className="font-mono text-slate-200 tabular-nums">
                  {completedCount}/{AGI_GAME_LEVELS.length} Levels Done
                </span>
                <span>·</span>
                <span className="font-mono text-amber-300 tabular-nums">
                  {totalStars}/{maxStars} Stars
                </span>
                <span>·</span>
                <span className="font-mono text-sky-300 tabular-nums">{progress.xp} XP</span>
              </div>
            </div>

            <a
              href="#study"
              onClick={() => onStartOrResume(resume.levelNumber)}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-lg bg-sky-400 px-5 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-sky-300 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300"
            >
              <span>
                {resume.hasProgress
                  ? `Continue Level ${resume.levelNumber}`
                  : 'Start Studying Level 1'}
              </span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>

          {/* Progress Bar */}
          <div className="mt-4">
            <div className="flex items-center justify-between text-[11px] font-medium text-slate-400">
              <span>Plan Completion</span>
              <span className="font-mono text-sky-300 tabular-nums">{percentDone}%</span>
            </div>
            <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#090d16]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-sky-400 to-blue-500 transition-all duration-300"
                style={{ width: `${Math.max(4, percentDone)}%` }}
              />
            </div>
          </div>

          {/* 5-Step Course Modules Mapped Directly to Study Levels */}
          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {activeCourse.modules.map((mod, idx) => {
              const levelNumber = idx + 1;
              const gameLevel = AGI_GAME_LEVELS[idx];
              const isUnlocked = levelNumber <= progress.unlockedLevel;
              const stars = progress.levelStars[levelNumber] ?? 0;
              const isCurrent = levelNumber === resume.levelNumber;

              return (
                <a
                  key={mod.id}
                  href={isUnlocked ? '#study' : undefined}
                  aria-disabled={!isUnlocked}
                  onClick={(e) => {
                    if (!isUnlocked) {
                      e.preventDefault();
                      return;
                    }
                    onStartOrResume(levelNumber);
                  }}
                  className={`flex flex-col justify-between rounded-xl border p-4 transition-colors ${
                    isCurrent
                      ? 'border-sky-400 bg-[#152238] hover:border-sky-300'
                      : isUnlocked
                        ? 'border-white/15 bg-[#0b1120] hover:border-sky-400/50'
                        : 'cursor-not-allowed border-white/5 bg-[#0b1120]/55 opacity-60'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-semibold text-sky-300 tabular-nums">
                        Step {mod.number}
                      </span>
                      {stars > 0 ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-300" aria-hidden="true" />
                      ) : isCurrent ? (
                        <Sparkles className="h-4 w-4 text-sky-300" aria-hidden="true" />
                      ) : !isUnlocked ? (
                        <Lock className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                      ) : null}
                    </div>

                    <h3 className="mt-2 font-display text-sm font-semibold text-slate-100 leading-snug">
                      {mod.shortTitle}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-400 line-clamp-3">
                      {mod.summary}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-2.5 text-[11px]">
                    <span
                      className={
                        isCurrent
                          ? 'font-semibold text-sky-300'
                          : stars > 0
                            ? 'text-emerald-300'
                            : 'text-slate-400'
                      }
                    >
                      {!isUnlocked
                        ? `Locked · Lvl ${levelNumber}`
                        : stars > 0
                          ? `Cleared · ${stars}/3 ★`
                          : isCurrent && resume.hasProgress
                            ? `Resume · Lvl ${levelNumber}`
                            : `Start · Lvl ${levelNumber}`}
                    </span>
                    {gameLevel && (
                      <span className="font-mono text-slate-400 tabular-nums">
                        +{gameLevel.xpReward} XP
                      </span>
                    )}
                  </div>
                </a>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
