import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Circle,
  Download,
  Heart,
  Lightbulb,
  Lock,
  RotateCcw,
  Star,
  Volume2,
  VolumeX,
  XCircle,
} from 'lucide-react';
import { CourseOfStudy } from '../data/agiCurriculum';
import { AGI_GAME_LEVELS } from '../data/agiGameLevels';
import { playTone } from '../utils/gameAudio';
import { downloadCompletionCertificate } from '../utils/certificateGenerator';
import {
  getResumePosition,
  LearningMilestones,
  SavedGameProgress,
} from '../utils/accountStorage';
import { AllAgiQuestionsBank } from './AllAgiQuestionsBank';
import { Study3DArtifact } from './agi3d/Study3DArtifact';

export type { LearningMilestones, SavedGameProgress };

type GameState = 'TITLE_MENU' | 'PLAYING' | 'LEVEL_COMPLETE' | 'GAME_OVER' | 'VICTORY';

interface StudySectionProps {
  learnerName: string;
  activeCourse: CourseOfStudy;
  milestones: LearningMilestones;
  progress: SavedGameProgress;
  onProgressChange: (updater: (prev: SavedGameProgress) => SavedGameProgress) => void;
  studyOpenSignal: number;
  requestedLevel?: { levelNumber: number; nonce: number } | null;
  onEditSetup: () => void;
  onCompleteStudy: () => void;
}

export function StudySection({
  learnerName,
  activeCourse,
  milestones,
  progress,
  onProgressChange,
  studyOpenSignal,
  requestedLevel,
  onEditSetup,
  onCompleteStudy,
}: StudySectionProps) {
  const resumePosition = getResumePosition(progress);

  const [gameState, setGameState] = useState<GameState>('TITLE_MENU');
  const [activeLevelNum, setActiveLevelNum] = useState<number>(() => resumePosition.levelNumber);
  const [challengeIdx, setChallengeIdx] = useState<number>(() => resumePosition.challengeIdx);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [hearts, setHearts] = useState<number>(3);
  const [streak, setStreak] = useState<number>(0);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [lastEarnedStars, setLastEarnedStars] = useState<number>(3);
  const [lastEarnedXp, setLastEarnedXp] = useState<number>(0);
  const [celebrateCount, setCelebrateCount] = useState<number>(0);

  useEffect(() => {
    if (studyOpenSignal > 0 && gameState === 'TITLE_MENU') {
      setActiveLevelNum(resumePosition.levelNumber);
      setChallengeIdx(resumePosition.challengeIdx);
      setSelectedOptionId(null);
      setHearts(3);
      setGameState('PLAYING');
    }
  }, [studyOpenSignal, gameState, resumePosition.levelNumber, resumePosition.challengeIdx]);

  useEffect(() => {
    if (!requestedLevel || requestedLevel.nonce <= 0) return;
    const clampedLevel = Math.max(
      1,
      Math.min(requestedLevel.levelNumber, progress.unlockedLevel)
    );
    const isSameAsResume = clampedLevel === resumePosition.levelNumber;
    setActiveLevelNum(clampedLevel);
    setChallengeIdx(isSameAsResume ? resumePosition.challengeIdx : 0);
    setSelectedOptionId(null);
    setHearts(3);
    setGameState('PLAYING');
  }, [requestedLevel, progress.unlockedLevel, resumePosition.levelNumber, resumePosition.challengeIdx]);

  const currentLevel =
    AGI_GAME_LEVELS.find((lvl) => lvl.levelNumber === activeLevelNum) ?? AGI_GAME_LEVELS[0];
  const currentChallenge =
    currentLevel.challenges[challengeIdx] ?? currentLevel.challenges[0];
  const selectedOption =
    currentChallenge.options.find((opt) => opt.id === selectedOptionId) ?? null;

  const totalStarsEarned = AGI_GAME_LEVELS.reduce(
    (sum, lvl) => sum + (progress.levelStars[lvl.levelNumber] ?? 0),
    0
  );
  const maxStars = AGI_GAME_LEVELS.length * 3;
  const clearedCount = Object.keys(progress.levelStars).length;

  const startLevel = (levelNum: number, startChallengeIdx = 0, persist = true) => {
    setActiveLevelNum(levelNum);
    setChallengeIdx(startChallengeIdx);
    setSelectedOptionId(null);
    setHearts(3);
    setGameState('PLAYING');
    if (persist) {
      onProgressChange((prev) => ({
        ...prev,
        currentLevel: levelNum,
        currentChallengeIdx: startChallengeIdx,
        hasStartedLevel: true,
      }));
    }
  };

  const handleOpenStudy = () => {
    // Resume from the level and mission the learner was previously playing
    startLevel(resumePosition.levelNumber, resumePosition.challengeIdx, true);
  };

  const handleSelectOption = (optionId: string) => {
    if (selectedOptionId && selectedOption?.isCorrect) {
      // Already answered correctly on this mission
      return;
    }

    const chosen = currentChallenge.options.find((o) => o.id === optionId);
    if (!chosen) return;

    setSelectedOptionId(optionId);

    if (chosen.isCorrect) {
      playTone('correct', soundEnabled);
      setStreak((s) => s + 1);
      setCelebrateCount((c) => c + 1);
    } else {
      playTone('wrong', soundEnabled);
      setStreak(0);
      setHearts((prev) => {
        const next = prev - 1;
        if (next <= 0) {
          setGameState('GAME_OVER');
        }
        return Math.max(0, next);
      });
    }
  };

  const handleAdvanceMission = () => {
    if (!selectedOption?.isCorrect) return;

    if (challengeIdx < currentLevel.challenges.length - 1) {
      const nextChallenge = challengeIdx + 1;
      setChallengeIdx(nextChallenge);
      setSelectedOptionId(null);
      onProgressChange((prev) => ({
        ...prev,
        currentLevel: currentLevel.levelNumber,
        currentChallengeIdx: nextChallenge,
        hasStartedLevel: true,
      }));
      return;
    }

    // Level cleared!
    const starsForRun = hearts === 3 ? 3 : hearts === 2 ? 2 : 1;
    const bonusXp = currentLevel.xpReward + (hearts === 3 ? 25 : 0);
    setLastEarnedStars(starsForRun);
    setLastEarnedXp(bonusXp);
    setCelebrateCount((c) => c + 1);
    playTone('unlock', soundEnabled);

    const isFinalLevel = currentLevel.levelNumber === AGI_GAME_LEVELS.length;

    onProgressChange((prev) => {
      const prevStars = prev.levelStars[currentLevel.levelNumber] ?? 0;
      const nextUnlocked = Math.min(
        AGI_GAME_LEVELS.length,
        Math.max(prev.unlockedLevel, currentLevel.levelNumber + 1)
      );
      return {
        unlockedLevel: nextUnlocked,
        levelStars: {
          ...prev.levelStars,
          [currentLevel.levelNumber]: Math.max(prevStars, starsForRun),
        },
        xp: prev.xp + bonusXp,
        currentLevel: isFinalLevel ? AGI_GAME_LEVELS.length : currentLevel.levelNumber + 1,
        currentChallengeIdx: 0,
        hasStartedLevel: true,
      };
    });

    if (isFinalLevel) {
      onCompleteStudy();
      setGameState('VICTORY');
    } else {
      setGameState('LEVEL_COMPLETE');
    }
  };

  const handleResetGame = () => {
    onProgressChange(() => ({
      unlockedLevel: 1,
      levelStars: {},
      xp: 0,
      currentLevel: 1,
      currentChallengeIdx: 0,
      hasStartedLevel: false,
    }));
    setStreak(0);
    startLevel(1, 0, false);
  };

  const readinessItems = [
    {
      label: 'Study Plan Ready',
      done: milestones.setupReady,
      actionLabel: 'Set up',
      onAction: onEditSetup,
      href: undefined as string | undefined,
    },
    {
      label: '3D Core Explored',
      done: milestones.explored3D,
      actionLabel: 'Open 3D',
      onAction: undefined as (() => void) | undefined,
      href: '#model-3d',
    },
    {
      label: 'Lab Tested',
      done: milestones.testedLab,
      actionLabel: 'Try Lab',
      onAction: undefined as (() => void) | undefined,
      href: '#comparison-lab',
    },
    {
      label: 'Levels 1–5 Completed',
      done: milestones.studyCompleted || clearedCount === AGI_GAME_LEVELS.length,
      actionLabel: 'Start',
      onAction: handleOpenStudy,
      href: undefined as string | undefined,
    },
  ];
  const completedArrangementsCount = readinessItems.filter((item) => item.done).length;

  return (
    <section id="study" className="border-t border-white/10 py-16 lg:py-20">
      <div className="mx-auto max-w-[1180px] px-6">
        {/* Section Heading & Study Trigger */}
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-sky-400">
              Level-Based Learning Game · {activeCourse.title}
            </p>
            <h2 className="mt-2 font-display text-2xl font-semibold text-slate-50 sm:text-3xl [text-wrap:balance]">
              {learnerName ? `${learnerName}, Study AGI Level by Level` : 'Study AGI Level by Level'}
            </h2>
            <p className="mt-2 text-base text-slate-400">
              Progress through five interactive levels—starting with Level 1 on what AGI is—by
              solving real-world concept missions to unlock the next stage.
            </p>
          </div>

          <button
            type="button"
            onClick={handleOpenStudy}
            className={`inline-flex min-h-[48px] items-center gap-2.5 rounded-lg px-6 py-3 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300 ${
              gameState === 'TITLE_MENU'
                ? 'bg-sky-400 text-slate-950 hover:bg-sky-300'
                : 'border border-sky-400/60 bg-[#152238] text-sky-300 hover:bg-[#1a2b47]'
            }`}
          >
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            <span>
              {resumePosition.hasProgress ? `Continue Level ${resumePosition.levelNumber}` : 'Study'}
            </span>
          </button>
        </div>

        {/* Learning Systems & Arrangements Readiness Strip */}
        <div className="blue-backlight-card mt-6 rounded-xl border border-sky-400/25 bg-[#0d1424] p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
            <span className="text-xs font-semibold text-slate-200">
              Learning Systems &amp; Arrangements
            </span>
            <span className="font-mono text-xs font-medium tabular-nums text-sky-300">
              {completedArrangementsCount}/{readinessItems.length} Completed
            </span>
          </div>
          <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {readinessItems.map((item) => (
              <div
                key={item.label}
                className="flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-[#111827] px-3 py-2.5 text-xs"
              >
                <div className="flex items-center gap-2">
                  {item.done ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-300" aria-hidden="true" />
                  ) : (
                    <Circle className="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
                  )}
                  <span className={item.done ? 'font-medium text-slate-100' : 'text-slate-300'}>
                    {item.label}
                  </span>
                </div>
                {!item.done &&
                  (item.href ? (
                    <a
                      href={item.href}
                      className="font-medium text-sky-300 hover:underline whitespace-nowrap shrink-0"
                    >
                      {item.actionLabel}
                    </a>
                  ) : item.onAction ? (
                    <button
                      type="button"
                      onClick={item.onAction}
                      className="font-medium text-sky-300 hover:underline whitespace-nowrap shrink-0"
                    >
                      {item.actionLabel}
                    </button>
                  ) : null)}
              </div>
            ))}
          </div>
        </div>

        {/* TITLE MENU (Collapsed Launcher View) */}
        {gameState === 'TITLE_MENU' && (
          <div className="relative mt-8">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-3 -z-10 rounded-2xl opacity-75 blur-2xl"
              style={{
                background:
                  'radial-gradient(ellipse at center, rgba(56,189,248,0.48) 0%, rgba(37,99,235,0.25) 60%, rgba(9,13,22,0) 85%)',
              }}
            />
            <div className="blue-backlight-strong rounded-xl border border-sky-400/35 bg-[#111827] p-6 sm:p-8">
            <div className="grid grid-cols-1 items-center gap-6 border-b border-white/10 pb-6 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <p className="text-xs font-medium text-slate-400">
                  5 Interactive Levels · Track: {activeCourse.shortLabel}
                </p>
                <h3 className="mt-1 font-display text-xl font-semibold text-slate-50">
                  {resumePosition.hasProgress
                    ? `Continue from Level ${resumePosition.levelNumber}`
                    : 'Ready to start Level 1?'}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">
                  {resumePosition.hasProgress ? (
                    <>
                      Click{' '}
                      <strong className="font-semibold text-sky-300">
                        Continue Level {resumePosition.levelNumber}
                      </strong>{' '}
                      to resume right where you left off
                      {resumePosition.challengeIdx > 0
                        ? ` (Mission ${resumePosition.challengeIdx + 1})`
                        : ''}
                      , or choose any unlocked level below.
                    </>
                  ) : (
                    <>
                      Click <strong className="font-semibold text-sky-300">Study</strong> to enter{' '}
                      <strong className="font-semibold text-slate-100">Level 1</strong>, learn what
                      Artificial General Intelligence is, and complete missions to earn stars and
                      unlock Levels 2–5.
                    </>
                  )}
                </p>
                <div className="mt-5">
                  <button
                    type="button"
                    onClick={handleOpenStudy}
                    className="inline-flex min-h-[46px] items-center gap-2 rounded-lg bg-sky-400 px-6 py-3 text-sm font-semibold text-slate-950 transition-colors hover:bg-sky-300 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300"
                  >
                    <BookOpen className="h-4 w-4" aria-hidden="true" />
                    <span>
                      {resumePosition.hasProgress
                        ? `Continue Level ${resumePosition.levelNumber}`
                        : 'Study'}
                    </span>
                  </button>
                </div>
              </div>

              <div className="lg:col-span-5">
                <Study3DArtifact
                  levelNumber={resumePosition.levelNumber}
                  isVictory={clearedCount === AGI_GAME_LEVELS.length}
                  celebrateCount={celebrateCount}
                />
              </div>
            </div>

            {/* Preview of the 5 Game Levels */}
            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {AGI_GAME_LEVELS.map((lvl) => {
                const isUnlocked = lvl.levelNumber <= progress.unlockedLevel;
                const isResumeTarget =
                  resumePosition.hasProgress && lvl.levelNumber === resumePosition.levelNumber;
                const stars = progress.levelStars[lvl.levelNumber] ?? 0;
                return (
                  <button
                    key={lvl.id}
                    type="button"
                    disabled={!isUnlocked}
                    onClick={() =>
                      startLevel(
                        lvl.levelNumber,
                        isResumeTarget ? resumePosition.challengeIdx : 0,
                        true
                      )
                    }
                    className={`flex flex-col justify-between rounded-lg border p-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-sky-400 ${
                      isResumeTarget
                        ? 'border-sky-400 bg-[#152238] hover:border-sky-300'
                        : isUnlocked
                          ? 'border-white/15 bg-[#0b1120] hover:border-sky-400/60'
                          : 'cursor-not-allowed border-white/5 bg-[#0b1120]/50 opacity-55'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-semibold text-sky-300 tabular-nums">
                          Level {lvl.levelNumber}
                        </span>
                        {!isUnlocked ? (
                          <Lock className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                        ) : stars > 0 ? (
                          <span className="font-mono text-xs text-amber-300 tabular-nums">
                            {stars}/3 ★
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-1.5 font-display text-sm font-semibold text-slate-100">
                        {lvl.title.replace(/^Level \d+:\s*/, '')}
                      </p>
                    </div>
                    <p
                      className={`mt-3 text-[11px] ${
                        isResumeTarget ? 'font-semibold text-sky-300' : 'text-slate-400'
                      }`}
                    >
                      {!isUnlocked
                        ? `Clear Level ${lvl.levelNumber - 1} to unlock`
                        : isResumeTarget
                          ? 'Continue · Resume'
                          : stars > 0
                            ? 'Completed · Replay'
                            : 'Unlocked · Start'}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
          </div>
        )}

        {/* ACTIVE GAME CONTAINER (PLAYING / LEVEL_COMPLETE / GAME_OVER / VICTORY) */}
        {gameState !== 'TITLE_MENU' && (
          <div className="relative mt-8">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-4 -z-10 rounded-2xl opacity-80 blur-2xl"
              style={{
                background:
                  'radial-gradient(ellipse at center, rgba(56,189,248,0.5) 0%, rgba(37,99,235,0.28) 55%, rgba(9,13,22,0) 85%)',
              }}
            />
            <div className="blue-backlight-strong rounded-xl border border-sky-400/40 bg-[#111827] p-5 sm:p-8">
            {/* Unobtrusive Top Game HUD */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
              <div className="flex flex-wrap items-center gap-4 text-xs sm:gap-6">
                <div>
                  <span className="text-slate-400">Level </span>
                  <span className="font-mono font-semibold tabular-nums text-sky-300">
                    {activeLevelNum}/{AGI_GAME_LEVELS.length}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400">XP </span>
                  <span className="font-mono font-semibold tabular-nums text-slate-100">
                    {progress.xp}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400">Streak </span>
                  <span className="font-mono font-semibold tabular-nums text-emerald-300">
                    {streak}
                  </span>
                </div>
                <div className="inline-flex items-center gap-1.5">
                  <Heart
                    className={`h-3.5 w-3.5 ${hearts > 0 ? 'text-rose-400' : 'text-slate-600'}`}
                    aria-hidden="true"
                  />
                  <span className="font-mono font-semibold tabular-nums text-slate-100">
                    Lives: {hearts}/3
                  </span>
                </div>
                <div>
                  <span className="text-slate-400">Stars </span>
                  <span className="font-mono font-semibold tabular-nums text-amber-300">
                    {totalStarsEarned}/{maxStars}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSoundEnabled((s) => !s)}
                  aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-white/10 bg-[#0b1120] px-3 py-1.5 text-xs font-medium text-slate-300 hover:border-white/25 hover:text-white"
                >
                  {soundEnabled ? (
                    <Volume2 className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />
                  ) : (
                    <VolumeX className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                  )}
                  <span>{soundEnabled ? 'Sound On' : 'Muted'}</span>
                </button>
              </div>
            </div>

            {/* 5-Level Map Strip */}
            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-5">
              {AGI_GAME_LEVELS.map((lvl) => {
                const isUnlocked = lvl.levelNumber <= progress.unlockedLevel;
                const isCurrent = lvl.levelNumber === activeLevelNum && gameState === 'PLAYING';
                const stars = progress.levelStars[lvl.levelNumber] ?? 0;

                return (
                  <button
                    key={lvl.id}
                    type="button"
                    disabled={!isUnlocked}
                    onClick={() => startLevel(lvl.levelNumber)}
                    className={`flex min-h-[44px] items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-xs transition-colors focus-visible:outline-2 focus-visible:outline-sky-400 ${
                      isCurrent
                        ? 'border-sky-400 bg-sky-400 text-slate-950 font-semibold'
                        : isUnlocked
                          ? 'border-white/15 bg-[#0b1120] text-slate-200 hover:border-sky-400/50'
                          : 'cursor-not-allowed border-white/5 bg-[#0b1120]/50 text-slate-500'
                    }`}
                  >
                    <span className="truncate font-mono tabular-nums">
                      Lvl {lvl.levelNumber}
                    </span>
                    {!isUnlocked ? (
                      <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    ) : stars > 0 ? (
                      <span
                        className={`shrink-0 font-mono text-[11px] tabular-nums ${
                          isCurrent ? 'text-slate-900' : 'text-amber-300'
                        }`}
                      >
                        {stars}★
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>

            {/* STATE: PLAYING */}
            {gameState === 'PLAYING' && (
              <div className="mt-7 grid grid-cols-1 gap-8 lg:grid-cols-12">
                {/* Left: 3D Level Artifact + Level Concept Explanation */}
                <div className="space-y-5 lg:col-span-6">
                  <Study3DArtifact
                    levelNumber={currentLevel.levelNumber}
                    isVictory={false}
                    celebrateCount={celebrateCount}
                  />
                  <div>
                    <p className="font-mono text-xs font-semibold text-sky-400">
                      Level {currentLevel.levelNumber} · Concept Brief
                    </p>
                    <h3 className="mt-1 font-display text-2xl font-bold text-slate-50">
                      {currentLevel.title}
                    </h3>
                    <p className="mt-1 text-sm text-slate-400">{currentLevel.subtitle}</p>
                  </div>

                  <p className="text-base leading-relaxed text-slate-200">
                    {currentLevel.coreDefinition}
                  </p>

                  <div className="border-t border-white/10 pt-4">
                    <div className="flex items-center gap-2 text-xs font-semibold text-sky-300">
                      <Lightbulb className="h-4 w-4" aria-hidden="true" />
                      <span>Analogy · {currentLevel.analogyTitle}</span>
                    </div>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
                      {currentLevel.analogyText}
                    </p>
                  </div>

                  <div className="border-t border-white/10 pt-4">
                    <p className="text-xs font-semibold text-slate-300">What to Remember</p>
                    <ul className="mt-2 space-y-1.5 text-sm text-slate-300">
                      {currentLevel.keyTakeaways.map((point) => (
                        <li key={point} className="flex items-start gap-2">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-400" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="border-t border-white/10 pt-4 text-xs text-slate-400">
                    Selected Course Focus:{' '}
                    <span className="font-medium text-sky-300">{activeCourse.title}</span>
                  </div>
                </div>

                {/* Right: Active Level Game Mission */}
                <div className="blue-backlight-card flex flex-col justify-between rounded-xl border border-sky-400/30 bg-[#0b1120] p-6 lg:col-span-6">
                  <div>
                    <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3">
                      <span className="font-mono text-xs font-semibold text-sky-300 tabular-nums">
                        Mission {challengeIdx + 1} of {currentLevel.challenges.length}
                      </span>
                      <span className="font-mono text-xs text-slate-400 tabular-nums">
                        Reward: +{currentLevel.xpReward} XP
                      </span>
                    </div>

                    <p className="mt-4 text-xs text-slate-400">
                      {currentChallenge.scenarioContext}
                    </p>
                    <h4 className="mt-1.5 font-display text-lg font-semibold text-slate-50">
                      {currentChallenge.prompt}
                    </h4>

                    <div className="mt-5 space-y-2.5">
                      {currentChallenge.options.map((opt) => {
                        const isPicked = selectedOptionId === opt.id;
                        const isRight = isPicked && opt.isCorrect;
                        const isWrong = isPicked && !opt.isCorrect;

                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => handleSelectOption(opt.id)}
                            className={`flex min-h-[48px] w-full items-start gap-3 rounded-lg border px-4 py-3 text-left text-sm transition-colors focus-visible:outline-2 focus-visible:outline-sky-400 ${
                              isRight
                                ? 'border-emerald-400/60 bg-emerald-500/10 text-slate-50'
                                : isWrong
                                  ? 'border-rose-400/60 bg-rose-500/10 text-slate-50'
                                  : 'border-white/10 bg-[#111827] text-slate-200 hover:border-sky-400/50'
                            }`}
                          >
                            <span
                              className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded font-mono text-xs font-semibold uppercase ${
                                isRight
                                  ? 'bg-emerald-400 text-slate-950'
                                  : isWrong
                                    ? 'bg-rose-400 text-slate-950'
                                    : 'bg-white/10 text-slate-300'
                              }`}
                            >
                              {opt.id}
                            </span>
                            <span className="leading-relaxed">{opt.label}</span>
                          </button>
                        );
                      })}
                    </div>

                    {selectedOption && (
                      <div
                        role="status"
                        className={`mt-4 flex items-start gap-2.5 rounded-lg border p-4 text-sm ${
                          selectedOption.isCorrect
                            ? 'border-emerald-400/40 bg-emerald-500/10 text-emerald-100'
                            : 'border-rose-400/40 bg-rose-500/10 text-rose-100'
                        }`}
                      >
                        {selectedOption.isCorrect ? (
                          <CheckCircle2
                            className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300"
                            aria-hidden="true"
                          />
                        ) : (
                          <XCircle
                            className="mt-0.5 h-4 w-4 shrink-0 text-rose-300"
                            aria-hidden="true"
                          />
                        )}
                        <span>{selectedOption.feedback}</span>
                      </div>
                    )}
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4">
                    <span className="text-xs text-slate-400">
                      {selectedOption?.isCorrect
                        ? 'Mission passed'
                        : 'Select the best answer to advance'}
                    </span>

                    <button
                      type="button"
                      disabled={!selectedOption?.isCorrect}
                      onClick={handleAdvanceMission}
                      className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-sky-400 px-5 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-sky-300 disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-sky-300"
                    >
                      <span>
                        {challengeIdx < currentLevel.challenges.length - 1
                          ? 'Next Mission'
                          : `Complete Level ${currentLevel.levelNumber}`}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* STATE: LEVEL_COMPLETE */}
            {gameState === 'LEVEL_COMPLETE' && (
              <div className="mx-auto max-w-xl py-8 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-300">
                  <Star className="h-6 w-6" aria-hidden="true" />
                </div>
                <p className="mt-4 font-mono text-xs font-semibold text-emerald-300">
                  Level {currentLevel.levelNumber} Cleared
                </p>
                <h3 className="mt-1 font-display text-2xl font-bold text-slate-50">
                  {currentLevel.title} Complete
                </h3>
                <p className="mt-2 text-sm text-slate-300">
                  You earned{' '}
                  <span className="font-mono font-semibold text-amber-300 tabular-nums">
                    {lastEarnedStars}/3 Stars
                  </span>{' '}
                  and{' '}
                  <span className="font-mono font-semibold text-sky-300 tabular-nums">
                    +{lastEarnedXp} XP
                  </span>
                  . Level {currentLevel.levelNumber + 1} is now unlocked.
                </p>

                <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => startLevel(currentLevel.levelNumber + 1)}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-sky-400 px-6 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-sky-300 whitespace-nowrap"
                  >
                    <span>Continue to Level {currentLevel.levelNumber + 1}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => startLevel(currentLevel.levelNumber)}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-white/15 bg-[#0b1120] px-5 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:border-white/30 whitespace-nowrap"
                  >
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    <span>Replay Level</span>
                  </button>
                </div>
              </div>
            )}

            {/* STATE: GAME_OVER */}
            {gameState === 'GAME_OVER' && (
              <div className="mx-auto max-w-xl py-8 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-500/15 text-rose-300">
                  <XCircle className="h-6 w-6" aria-hidden="true" />
                </div>
                <p className="mt-4 font-mono text-xs font-semibold text-rose-300">
                  Out of Lives
                </p>
                <h3 className="mt-1 font-display text-2xl font-bold text-slate-50">
                  Review Level {currentLevel.levelNumber} &amp; Try Again
                </h3>
                <p className="mt-2 text-sm text-slate-300">
                  No worries—learning AGI takes practice. Restart Level {currentLevel.levelNumber}{' '}
                  with 3 fresh lives and check the concept brief before answering.
                </p>

                <div className="mt-7 flex justify-center">
                  <button
                    type="button"
                    onClick={() => startLevel(currentLevel.levelNumber)}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-sky-400 px-6 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-sky-300 whitespace-nowrap"
                  >
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    <span>Retry Level {currentLevel.levelNumber}</span>
                  </button>
                </div>
              </div>
            )}

            {/* STATE: VICTORY */}
            {gameState === 'VICTORY' && (
              <div className="mx-auto max-w-xl py-6 text-center">
                <div className="mx-auto mb-5 max-w-sm">
                  <Study3DArtifact
                    levelNumber={AGI_GAME_LEVELS.length}
                    isVictory={true}
                    celebrateCount={celebrateCount}
                  />
                </div>
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-500/15 text-amber-300">
                  <Award className="h-6 w-6" aria-hidden="true" />
                </div>
                <p className="mt-4 font-mono text-xs font-semibold text-emerald-300">
                  All {AGI_GAME_LEVELS.length} Levels Mastered
                </p>
                <h3 className="mt-1 font-display text-2xl font-bold text-slate-50">
                  {learnerName
                    ? `Congratulations, ${learnerName}!`
                    : 'AGI Study Game Complete!'}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">
                  You completed all {clearedCount} levels in the{' '}
                  <strong className="text-slate-100">{activeCourse.title}</strong> track, earning{' '}
                  <span className="font-mono font-semibold text-amber-300 tabular-nums">
                    {totalStarsEarned}/{maxStars} Stars
                  </span>{' '}
                  and{' '}
                  <span className="font-mono font-semibold text-sky-300 tabular-nums">
                    {progress.xp} Total XP
                  </span>
                  .
                </p>

                <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      downloadCompletionCertificate({
                        learnerName,
                        courseTitle: activeCourse.title,
                        totalStars: totalStarsEarned,
                        maxStars,
                        totalXp: progress.xp,
                        levelsCompleted: AGI_GAME_LEVELS.length,
                      })
                    }
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-emerald-400 px-6 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-emerald-300 whitespace-nowrap"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    <span>Download Certificate</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleResetGame}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-sky-400 px-6 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-sky-300 whitespace-nowrap"
                  >
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    <span>Play Again from Level 1</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => startLevel(1)}
                    className="inline-flex min-h-[44px] items-center rounded-lg border border-white/15 bg-[#0b1120] px-5 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:border-white/30 whitespace-nowrap"
                  >
                    Replay Any Level
                  </button>
                </div>
              </div>
            )}
          </div>
          </div>
        )}

        <AllAgiQuestionsBank activeCourse={activeCourse} />
      </div>
    </section>
  );
}
