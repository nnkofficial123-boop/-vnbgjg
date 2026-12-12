/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { Navbar, NavSectionId } from './components/Navbar';
import { Hero } from './components/Hero';
import { ConceptOverview } from './components/ConceptOverview';
import { TopAgiToolsSection } from './components/TopAgiToolsSection';
import { Agi3DModelSection } from './components/Agi3DModelSection';
import { ComparisonLab } from './components/ComparisonLab';
import { LearningMilestones, SavedGameProgress, StudySection } from './components/StudySection';
import { CreatorAboutSection } from './components/CreatorAboutSection';
import { NamePromptModal } from './components/NamePromptModal';
import { BookSectionWrapper } from './components/BookSectionWrapper';
import { SiteViewsBar } from './components/SiteViewsBar';
import { SiteLogo } from './components/SiteLogo';
import { QuickStudyPlanSection } from './components/QuickStudyPlanSection';
import { CourseId, getCourseById } from './data/agiCurriculum';
import {
  createDefaultMilestones,
  createEmptyGameProgress,
  createLearnerAccount,
  getResumePosition,
  LearnerAccount,
  loadAccountStore,
  loadSessionAccountId,
  mergeAccounts,
  normalizeAccountName,
  saveAccounts,
  saveActiveAccountId,
  saveSessionAccountId,
} from './utils/accountStorage';

const QUICK_NAV_ITEMS: { id: NavSectionId; label: string; href: string }[] = [
  { id: 'what-is-agi', label: 'What is AGI?', href: '#what-is-agi' },
  { id: 'model-3d', label: '3D Model', href: '#model-3d' },
  { id: 'comparison-lab', label: 'Interactive Lab', href: '#comparison-lab' },
  { id: 'study', label: 'Study', href: '#study' },
];

export default function App() {
  const [initialStore] = useState(() => loadAccountStore());
  const [accounts, setAccounts] = useState<LearnerAccount[]>(initialStore.accounts);
  const [activeAccountId, setActiveAccountId] = useState<string | null>(() =>
    loadSessionAccountId(initialStore.accounts)
  );
  const [guestMilestones, setGuestMilestones] = useState<LearningMilestones>(() =>
    createDefaultMilestones(false)
  );
  const [guestProgress, setGuestProgress] = useState<SavedGameProgress>(() =>
    createEmptyGameProgress()
  );

  // Open entry gate on new visit/tab until the user enters or clicks Continue
  const [isSetupModalOpen, setIsSetupModalOpen] = useState<boolean>(
    () => !loadSessionAccountId(initialStore.accounts)
  );
  const [modalEditAccountId, setModalEditAccountId] = useState<string | null>(null);

  const [studyOpenSignal, setStudyOpenSignal] = useState<number>(0);
  const [requestedStudyLevel, setRequestedStudyLevel] = useState<{
    levelNumber: number;
    nonce: number;
  } | null>(null);
  const [sessionVersion, setSessionVersion] = useState<number>(0);

  const [activeNavSection, setActiveNavSection] = useState<NavSectionId>('what-is-agi');
  const [sectionSlidePulse, setSectionSlidePulse] = useState<Record<NavSectionId, number>>({
    'what-is-agi': 0,
    'model-3d': 0,
    'comparison-lab': 0,
    study: 0,
  });

  const activeAccount = activeAccountId
    ? accounts.find((acc) => acc.id === activeAccountId) ?? null
    : null;
  const isSignedIn = Boolean(activeAccount);
  const learnerName = activeAccount?.name ?? '';
  const courseId: CourseId = activeAccount?.courseId ?? 'foundations';
  const milestones = activeAccount?.milestones ?? guestMilestones;
  const gameProgress = activeAccount?.gameProgress ?? guestProgress;

  useEffect(() => {
    saveAccounts(accounts);
  }, [accounts]);

  useEffect(() => {
    saveActiveAccountId(activeAccountId);
    saveSessionAccountId(activeAccountId);
  }, [activeAccountId]);

  const syncAccountToServer = useCallback((account: LearnerAccount) => {
    void fetch('/api/accounts/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(account),
    }).catch(() => {
      // Ignore transient offline sync errors; localStorage remains saved
    });
  }, []);

  useEffect(() => {
    let active = true;
    void fetch('/api/accounts')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { accounts?: unknown[] } | null) => {
        if (!active || !data || !Array.isArray(data.accounts)) return;
        setAccounts((prev) => mergeAccounts(prev, data.accounts!));
      })
      .catch(() => {
        // Ignore if server unavailable
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSelectSection = useCallback((sectionId: NavSectionId) => {
    setActiveNavSection(sectionId);
    setSectionSlidePulse((prev) => ({
      ...prev,
      [sectionId]: prev[sectionId] + 1,
    }));
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash.replace('#', '') as NavSectionId;
      if (
        hash === 'what-is-agi' ||
        hash === 'model-3d' ||
        hash === 'comparison-lab' ||
        hash === 'study'
      ) {
        handleSelectSection(hash);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [handleSelectSection]);

  const updateActiveAccountMilestones = useCallback(
    (updater: (prev: LearningMilestones) => LearningMilestones) => {
      if (!activeAccountId) {
        setGuestMilestones(updater);
        return;
      }
      setAccounts((prev) =>
        prev.map((acc) => {
          if (acc.id !== activeAccountId) return acc;
          const updated = {
            ...acc,
            lastActiveAt: new Date().toISOString(),
            milestones: updater(acc.milestones),
          };
          syncAccountToServer(updated);
          return updated;
        })
      );
    },
    [activeAccountId, syncAccountToServer]
  );

  const handleGameProgressChange = useCallback(
    (updater: (prev: SavedGameProgress) => SavedGameProgress) => {
      if (!activeAccountId) {
        setGuestProgress(updater);
        return;
      }
      setAccounts((prev) =>
        prev.map((acc) => {
          if (acc.id !== activeAccountId) return acc;
          const updated = {
            ...acc,
            lastActiveAt: new Date().toISOString(),
            gameProgress: updater(acc.gameProgress),
          };
          syncAccountToServer(updated);
          return updated;
        })
      );
    },
    [activeAccountId, syncAccountToServer]
  );

  const handleSelectSavedAccount = useCallback((accountId: string) => {
    const target = accounts.find((acc) => acc.id === accountId);
    if (!target) return;
    const resume = getResumePosition(target.gameProgress);
    const updatedTarget = {
      ...target,
      lastActiveAt: new Date().toISOString(),
    };
    setAccounts((prev) =>
      prev.map((acc) => (acc.id === accountId ? updatedTarget : acc))
    );
    syncAccountToServer(updatedTarget);
    setActiveAccountId(accountId);
    setRequestedStudyLevel(null);
    setSessionVersion((v) => v + 1);
    setIsSetupModalOpen(false);

    if (resume.hasProgress) {
      handleSelectSection('study');
      setStudyOpenSignal((s) => s + 1);
      window.setTimeout(() => {
        document.getElementById('study')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 80);
    } else {
      setStudyOpenSignal(0);
    }
  }, [accounts, handleSelectSection, syncAccountToServer]);

  const handleCreateAccount = useCallback(
    (name: string, chosenCourseId: CourseId, photoDataUrl?: string) => {
      const normalized = normalizeAccountName(name);
      const existing = accounts.find((acc) => normalizeAccountName(acc.name) === normalized);
      if (existing) {
        handleSelectSavedAccount(existing.id);
        return;
      }

      // Create brand-new one-time locked account (preserving current guest exploration if any)
      const hasGuestActivity =
        guestMilestones.explored3D ||
        guestMilestones.testedLab ||
        guestMilestones.studyCompleted ||
        guestProgress.xp > 0;

      const newAccount = createLearnerAccount(
        name,
        chosenCourseId,
        hasGuestActivity ? guestMilestones : undefined,
        hasGuestActivity ? guestProgress : undefined,
        photoDataUrl
      );

      setAccounts((prev) => [newAccount, ...prev]);
      syncAccountToServer(newAccount);
      setActiveAccountId(newAccount.id);
      setGuestMilestones(createDefaultMilestones(false));
      setGuestProgress(createEmptyGameProgress());
      setStudyOpenSignal(0);
      setRequestedStudyLevel(null);
      setSessionVersion((v) => v + 1);
      setIsSetupModalOpen(false);
    },
    [accounts, guestMilestones, guestProgress, handleSelectSavedAccount, syncAccountToServer]
  );

  const handleUpdateAccountPhoto = useCallback((accountId: string, photoDataUrl?: string) => {
    setAccounts((prev) =>
      prev.map((acc) => {
        if (acc.id !== accountId) return acc;
        const updated = {
          ...acc,
          photoDataUrl,
          lastActiveAt: new Date().toISOString(),
        };
        syncAccountToServer(updated);
        return updated;
      })
    );
  }, [syncAccountToServer]);

  const handleUpdateAccountProfile = useCallback(
    (accountId: string, name: string, photoDataUrl?: string) => {
      const cleanName = name.trim();
      if (!cleanName) return;
      setAccounts((prev) =>
        prev.map((acc) => {
          if (acc.id !== accountId) return acc;
          const updated = {
            ...acc,
            name: cleanName,
            photoDataUrl,
            lastActiveAt: new Date().toISOString(),
          };
          syncAccountToServer(updated);
          return updated;
        })
      );
    },
    [syncAccountToServer]
  );

  const openSetupModal = useCallback((editAccountId: string | null = null) => {
    setModalEditAccountId(editAccountId);
    setIsSetupModalOpen(true);
  }, []);

  const handleDeleteAccount = useCallback(
    (accountId: string) => {
      setAccounts((prev) => prev.filter((acc) => acc.id !== accountId));
      void fetch(`/api/accounts/${encodeURIComponent(accountId)}`, {
        method: 'DELETE',
      }).catch(() => {
        // Ignore delete sync errors
      });
      if (activeAccountId === accountId) {
        setActiveAccountId(null);
        setGuestMilestones(createDefaultMilestones(false));
        setGuestProgress(createEmptyGameProgress());
        setStudyOpenSignal(0);
        setRequestedStudyLevel(null);
        setSessionVersion((v) => v + 1);
        openSetupModal(null);
      }
    },
    [activeAccountId, openSetupModal]
  );

  const handleSignOut = () => {
    // Non-destructive sign-out: keeps all saved accounts, one-time learn options, stars, XP, and milestones intact
    setActiveAccountId(null);
    setGuestMilestones(createDefaultMilestones(false));
    setGuestProgress(createEmptyGameProgress());
    setStudyOpenSignal(0);
    setRequestedStudyLevel(null);
    setSessionVersion((v) => v + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    openSetupModal(null);
  };

  const markExplored3D = useCallback(() => {
    updateActiveAccountMilestones((prev) =>
      prev.explored3D ? prev : { ...prev, explored3D: true }
    );
  }, [updateActiveAccountMilestones]);

  const markTestedLab = useCallback(() => {
    updateActiveAccountMilestones((prev) =>
      prev.testedLab ? prev : { ...prev, testedLab: true }
    );
  }, [updateActiveAccountMilestones]);

  const markStudyCompleted = useCallback(() => {
    updateActiveAccountMilestones((prev) =>
      prev.studyCompleted ? prev : { ...prev, studyCompleted: true }
    );
  }, [updateActiveAccountMilestones]);

  const activeCourse = getCourseById(courseId);
  const resumePosition = getResumePosition(gameProgress);

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#090d16] text-slate-100">
      {/* Bright Blue Ambient Backlights Behind All Page Sections */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-0 overflow-hidden"
      >
        <div
          className="absolute -top-32 left-1/2 h-[540px] w-[960px] -translate-x-1/2 rounded-full opacity-45 blur-3xl"
          style={{
            background:
              'radial-gradient(circle, rgba(56,189,248,0.45) 0%, rgba(37,99,235,0.25) 45%, rgba(9,13,22,0) 75%)',
          }}
        />
        <div
          className="absolute top-[38%] -left-40 h-[520px] w-[620px] rounded-full opacity-40 blur-3xl"
          style={{
            background:
              'radial-gradient(circle, rgba(14,165,233,0.45) 0%, rgba(37,99,235,0.22) 50%, rgba(9,13,22,0) 75%)',
          }}
        />
        <div
          className="absolute top-[65%] -right-40 h-[540px] w-[680px] rounded-full opacity-40 blur-3xl"
          style={{
            background:
              'radial-gradient(circle, rgba(56,189,248,0.42) 0%, rgba(29,78,216,0.25) 50%, rgba(9,13,22,0) 75%)',
          }}
        />
      </div>

      <div className="relative z-10">
        {isSignedIn && (
          <>
            <Navbar
              isSignedIn={isSignedIn}
              resumeLevel={resumePosition.levelNumber}
              hasResumeProgress={resumePosition.hasProgress}
              onSelectSection={handleSelectSection}
              onStartStudy={() => setStudyOpenSignal((s) => s + 1)}
              onSignOut={handleSignOut}
              onOpenAccount={() => openSetupModal(null)}
            />

            <main>
          <div className="mx-auto max-w-[1180px] space-y-5 px-6 pt-6">
            {/* Large Prominent Site Logo Showcase */}
            <div className="blue-backlight-strong flex flex-wrap items-center justify-center gap-4 rounded-2xl border border-sky-400/45 bg-[#0d1629] px-6 py-5 sm:justify-between sm:px-8 sm:py-6">
              <SiteLogo
                size="xl"
                subtitle="Artificial General Intelligence · Interactive Education"
              />
              <div className="text-center sm:text-right">
                <p className="text-xs font-semibold tracking-wide text-sky-400 uppercase">
                  Official Learning Portal
                </p>
                <p className="mt-1 text-xs text-slate-300">
                  5 Interactive Levels · 3D Concepts · Live Lab
                </p>
              </div>
            </div>

            <div className="blue-backlight-strong flex flex-wrap items-center justify-between gap-4 rounded-xl border border-sky-400/45 bg-[#0d1629] px-6 py-4">
              <div className="flex items-center gap-4">
                {isSignedIn && (
                  <button
                    type="button"
                    onClick={() => openSetupModal(activeAccount?.id ?? null)}
                    title="Edit your name & profile photo"
                    className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-sky-400/70 bg-[#13223b] text-sky-200 shadow-[0_0_20px_rgba(56,189,248,0.4)] transition-transform hover:scale-105"
                  >
                    {activeAccount?.photoDataUrl ? (
                      <img
                        src={activeAccount.photoDataUrl}
                        alt={`${learnerName} profile`}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <span className="font-display text-xl font-bold uppercase">
                        {learnerName.slice(0, 1) || 'A'}
                      </span>
                    )}
                  </button>
                )}
                <div>
                  <p className="font-display text-2xl font-extrabold tracking-tight text-sky-300 sm:text-4xl drop-shadow-[0_0_16px_rgba(56,189,248,0.5)]">
                    {isSignedIn && learnerName ? `Welcome, ${learnerName}` : 'Welcome, Guest'}
                  </p>
                  <p className="mt-1 text-xs font-medium text-slate-300">
                    Track: <span className="text-sky-200">{activeCourse.title}</span>
                    {isSignedIn ? ' · Account Saved (1x)' : ' · Set up your account once to save progress'}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                {resumePosition.hasProgress && (
                  <a
                    href="#study"
                    onClick={() => {
                      handleSelectSection('study');
                      setStudyOpenSignal((s) => s + 1);
                    }}
                    className="inline-flex min-h-[38px] items-center rounded-lg bg-sky-400 px-4 py-1.5 text-xs font-semibold text-slate-950 transition-colors hover:bg-sky-300"
                  >
                    Continue Level {resumePosition.levelNumber} →
                  </a>
                )}
                {isSignedIn && activeAccount && (
                  <button
                    type="button"
                    onClick={() => openSetupModal(activeAccount.id)}
                    className="inline-flex min-h-[38px] items-center rounded-lg border border-sky-400/50 bg-[#13223b] px-3.5 py-1.5 text-xs font-semibold text-sky-200 transition-colors hover:border-sky-300 hover:bg-sky-400/20"
                  >
                    Edit Name &amp; Photo
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => openSetupModal(null)}
                  className="inline-flex min-h-[38px] items-center rounded-lg border border-white/15 bg-[#0b1120] px-3.5 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-sky-400/40 hover:text-sky-200"
                >
                  {isSignedIn ? 'Switch Account' : 'Sign In / Set Up'}
                </button>
                {isSignedIn && (
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="inline-flex min-h-[38px] items-center rounded-lg border border-white/15 bg-[#0b1120] px-3.5 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-rose-400/50 hover:text-rose-200"
                  >
                    Sign Out
                  </button>
                )}
              </div>
            </div>
          </div>

          <SiteViewsBar
            learnerName={isSignedIn ? learnerName : ''}
            courseTitle={isSignedIn ? activeCourse.title : ''}
            profilePhoto={isSignedIn ? activeAccount?.photoDataUrl : undefined}
          />

          <CreatorAboutSection />

          <QuickStudyPlanSection
            learnerName={learnerName}
            activeCourse={activeCourse}
            progress={gameProgress}
            onStartOrResume={(levelNumber) => {
              handleSelectSection('study');
              if (typeof levelNumber === 'number') {
                setRequestedStudyLevel((prev) => ({
                  levelNumber,
                  nonce: (prev?.nonce ?? 0) + 1,
                }));
              } else {
                setStudyOpenSignal((s) => s + 1);
              }
            }}
          />

          {/* Quick Section Navigation Strip (Site Logo + What is AGI?, 3D Model, Interactive Lab, Study) */}
          <nav
            aria-label="Section quick navigation"
            className="border-y border-sky-400/30 bg-[#0b1324]/90 backdrop-blur-sm"
          >
            <div className="mx-auto flex max-w-[1180px] flex-wrap items-center justify-between gap-4 px-6 py-3.5">
              <a
                href="#"
                className="inline-flex items-center transition-opacity hover:opacity-90"
              >
                <SiteLogo size="sm" />
              </a>
              <div className="flex flex-wrap items-center gap-6 sm:gap-9">
                {QUICK_NAV_ITEMS.map((item) => {
                  const isActive = activeNavSection === item.id;
                  return (
                    <a
                      key={item.id}
                      href={item.href}
                      onClick={() => {
                        handleSelectSection(item.id);
                        if (item.id === 'study') {
                          setStudyOpenSignal((s) => s + 1);
                        }
                      }}
                      className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap ${
                        isActive
                          ? 'text-sky-300'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      <span>{item.label}</span>
                      {isActive && (
                        <span
                          aria-hidden="true"
                          className="absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full bg-sky-400"
                        />
                      )}
                    </a>
                  );
                })}
              </div>
            </div>
          </nav>

          <Hero
            learnerName={learnerName}
            profilePhoto={activeAccount?.photoDataUrl}
            activeCourse={activeCourse}
            isSignedIn={isSignedIn}
            resumeLevel={resumePosition.levelNumber}
            hasResumeProgress={resumePosition.hasProgress}
            onEditSetup={() => openSetupModal(null)}
            onEditProfile={() => openSetupModal(activeAccount?.id ?? null)}
            onSignOut={handleSignOut}
            onStartStudy={() => {
              handleSelectSection('study');
              setStudyOpenSignal((s) => s + 1);
            }}
          />

          <div className="space-y-8 py-8">
            <BookSectionWrapper
              sectionId="what-is-agi"
              chapterNumber={1}
              totalChapters={4}
              chapterTitle="What is AGI?"
              flipPulse={sectionSlidePulse['what-is-agi']}
              nextTarget={{ id: 'model-3d', label: '3D Model', href: '#model-3d' }}
              onNavigateSection={handleSelectSection}
            >
              <ConceptOverview />
              <TopAgiToolsSection />
            </BookSectionWrapper>

            <BookSectionWrapper
              sectionId="model-3d"
              chapterNumber={2}
              totalChapters={4}
              chapterTitle="3D Model"
              flipPulse={sectionSlidePulse['model-3d']}
              prevTarget={{ id: 'what-is-agi', label: 'What is AGI?', href: '#what-is-agi' }}
              nextTarget={{
                id: 'comparison-lab',
                label: 'Interactive Lab',
                href: '#comparison-lab',
              }}
              onNavigateSection={handleSelectSection}
            >
              <Agi3DModelSection onExplore={markExplored3D} />
            </BookSectionWrapper>

            <BookSectionWrapper
              sectionId="comparison-lab"
              chapterNumber={3}
              totalChapters={4}
              chapterTitle="Interactive Lab"
              flipPulse={sectionSlidePulse['comparison-lab']}
              prevTarget={{ id: 'model-3d', label: '3D Model', href: '#model-3d' }}
              nextTarget={{ id: 'study', label: 'Study', href: '#study' }}
              onNavigateSection={handleSelectSection}
            >
              <ComparisonLab
                recommendedScenarioId={activeCourse.recommendedScenarioId}
                onTestLab={markTestedLab}
              />
            </BookSectionWrapper>

            <BookSectionWrapper
              sectionId="study"
              chapterNumber={4}
              totalChapters={4}
              chapterTitle="Study"
              flipPulse={sectionSlidePulse.study}
              prevTarget={{
                id: 'comparison-lab',
                label: 'Interactive Lab',
                href: '#comparison-lab',
              }}
              onNavigateSection={handleSelectSection}
            >
              <StudySection
                key={`study-${activeAccountId ?? 'guest'}-${sessionVersion}`}
                learnerName={learnerName}
                activeCourse={activeCourse}
                milestones={milestones}
                progress={gameProgress}
                onProgressChange={handleGameProgressChange}
                studyOpenSignal={studyOpenSignal}
                requestedLevel={requestedStudyLevel}
                onEditSetup={() => openSetupModal(null)}
                onCompleteStudy={markStudyCompleted}
              />
            </BookSectionWrapper>
          </div>
        </main>

        <footer className="border-t border-white/10 py-10">
          <div className="mx-auto flex max-w-[1180px] flex-col items-start justify-between gap-4 px-6 text-sm text-slate-400 sm:flex-row sm:items-center">
            <div className="flex flex-wrap items-center gap-3">
              <SiteLogo size="sm" showText={false} />
              <p>
                AGI learning portal site — Created by Muhammed Nihal (Islamic Da&apos;wa Academy,
                Akode, Kerala, India).
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-6 text-xs">
              <a
                href="#what-is-agi"
                onClick={() => handleSelectSection('what-is-agi')}
                className="hover:text-slate-200 transition-colors"
              >
                What is AGI?
              </a>
              <a
                href="#top-agi-tools"
                onClick={() => handleSelectSection('what-is-agi')}
                className="hover:text-slate-200 transition-colors"
              >
                Top AGI Tools
              </a>
              <a
                href="#model-3d"
                onClick={() => handleSelectSection('model-3d')}
                className="hover:text-slate-200 transition-colors"
              >
                3D Model
              </a>
              <a
                href="#comparison-lab"
                onClick={() => handleSelectSection('comparison-lab')}
                className="hover:text-slate-200 transition-colors"
              >
                Interactive Lab
              </a>
              <a
                href="#study"
                onClick={() => {
                  handleSelectSection('study');
                  setStudyOpenSignal((s) => s + 1);
                }}
                className="hover:text-slate-200 transition-colors"
              >
                Study
              </a>
              <a
                href="#about-creator"
                className="hover:text-slate-200 transition-colors"
              >
                About Creator
              </a>
              {isSignedIn && (
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="text-slate-300 underline decoration-slate-600 underline-offset-4 transition-colors hover:text-rose-300"
                >
                  Sign out
                </button>
              )}
            </div>
          </div>
            </footer>
          </>
        )}

        <NamePromptModal
          isOpen={!isSignedIn || isSetupModalOpen}
          requireAccessGate={!isSignedIn}
          initialEditAccountId={modalEditAccountId}
          savedAccounts={accounts}
          activeAccountId={activeAccountId}
          onSelectSavedAccount={handleSelectSavedAccount}
          onCreateAccount={handleCreateAccount}
          onUpdateAccountPhoto={handleUpdateAccountPhoto}
          onUpdateAccountProfile={handleUpdateAccountProfile}
          onDeleteAccount={handleDeleteAccount}
          onClose={() => {
            if (isSignedIn) {
              setModalEditAccountId(null);
              setIsSetupModalOpen(false);
            }
          }}
        />
      </div>
    </div>
  );
}
