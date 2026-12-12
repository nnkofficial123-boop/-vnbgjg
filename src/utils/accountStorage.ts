import { COURSES_OF_STUDY, CourseId } from '../data/agiCurriculum';
import { AGI_GAME_LEVELS } from '../data/agiGameLevels';

export interface SavedGameProgress {
  unlockedLevel: number;
  levelStars: Record<number, number>;
  xp: number;
  currentLevel?: number;
  currentChallengeIdx?: number;
  hasStartedLevel?: boolean;
}

export interface LearningMilestones {
  setupReady: boolean;
  explored3D: boolean;
  testedLab: boolean;
  studyCompleted: boolean;
}

export interface LearnerAccount {
  id: string;
  name: string;
  courseId: CourseId;
  photoDataUrl?: string;
  setupLocked: true;
  createdAt: string;
  lastActiveAt: string;
  milestones: LearningMilestones;
  gameProgress: SavedGameProgress;
}

export const ACCOUNTS_STORAGE_KEY = 'agi_guide_accounts_v1';
export const ACTIVE_ACCOUNT_ID_KEY = 'agi_guide_active_account_id_v1';

// Legacy keys from before multi-account preservation (migrated non-destructively)
const LEGACY_NAME_KEY = 'agi_guide_learner_name';
const LEGACY_COURSE_KEY = 'agi_guide_course_id';
const LEGACY_GAME_PROGRESS_KEY = 'agi_guide_game_progress';
const LEGACY_MILESTONES_KEY = 'agi_guide_milestones';

export function isValidCourseId(value: string | null | undefined): value is CourseId {
  return COURSES_OF_STUDY.some((course) => course.id === value);
}

export function createEmptyGameProgress(): SavedGameProgress {
  return {
    unlockedLevel: 1,
    levelStars: {},
    xp: 0,
    currentLevel: 1,
    currentChallengeIdx: 0,
    hasStartedLevel: false,
  };
}

export function createDefaultMilestones(setupReady: boolean): LearningMilestones {
  return {
    setupReady,
    explored3D: false,
    testedLab: false,
    studyCompleted: false,
  };
}

export function getResumePosition(progress: SavedGameProgress): {
  levelNumber: number;
  challengeIdx: number;
  hasProgress: boolean;
} {
  const maxUnlocked = Math.max(1, Math.min(progress.unlockedLevel || 1, AGI_GAME_LEVELS.length));
  const rawLevel =
    typeof progress.currentLevel === 'number' && Number.isFinite(progress.currentLevel)
      ? Math.round(progress.currentLevel)
      : maxUnlocked;
  const levelNumber = Math.max(1, Math.min(rawLevel, maxUnlocked));
  const levelDef =
    AGI_GAME_LEVELS.find((lvl) => lvl.levelNumber === levelNumber) ?? AGI_GAME_LEVELS[0];
  const maxChallenge = Math.max(0, levelDef.challenges.length - 1);
  const rawChallenge =
    typeof progress.currentChallengeIdx === 'number' && Number.isFinite(progress.currentChallengeIdx)
      ? Math.round(progress.currentChallengeIdx)
      : 0;
  const challengeIdx = Math.max(0, Math.min(rawChallenge, maxChallenge));
  const hasProgress =
    Boolean(progress.hasStartedLevel) ||
    maxUnlocked > 1 ||
    progress.xp > 0 ||
    levelNumber > 1 ||
    challengeIdx > 0 ||
    Object.keys(progress.levelStars).length > 0;

  return { levelNumber, challengeIdx, hasProgress };
}

function sanitizeGameProgress(raw: unknown): SavedGameProgress {
  if (!raw || typeof raw !== 'object') {
    return createEmptyGameProgress();
  }
  const obj = raw as Partial<SavedGameProgress>;
  const levelStars: Record<number, number> = {};
  if (obj.levelStars && typeof obj.levelStars === 'object') {
    for (const [k, v] of Object.entries(obj.levelStars)) {
      const lvl = Number(k);
      const stars = Number(v);
      if (Number.isInteger(lvl) && lvl >= 1 && lvl <= AGI_GAME_LEVELS.length && Number.isFinite(stars)) {
        levelStars[lvl] = Math.max(0, Math.min(3, Math.round(stars)));
      }
    }
  }
  const unlockedLevel =
    typeof obj.unlockedLevel === 'number' && obj.unlockedLevel >= 1
      ? Math.min(Math.round(obj.unlockedLevel), AGI_GAME_LEVELS.length)
      : 1;
  const rawCurrent =
    typeof obj.currentLevel === 'number' && Number.isFinite(obj.currentLevel)
      ? Math.round(obj.currentLevel)
      : unlockedLevel;
  const currentLevel = Math.max(1, Math.min(rawCurrent, unlockedLevel));
  const levelDef =
    AGI_GAME_LEVELS.find((lvl) => lvl.levelNumber === currentLevel) ?? AGI_GAME_LEVELS[0];
  const rawChallenge =
    typeof obj.currentChallengeIdx === 'number' && Number.isFinite(obj.currentChallengeIdx)
      ? Math.round(obj.currentChallengeIdx)
      : 0;
  const currentChallengeIdx = Math.max(0, Math.min(rawChallenge, Math.max(0, levelDef.challenges.length - 1)));
  const xp = typeof obj.xp === 'number' && Number.isFinite(obj.xp) && obj.xp >= 0 ? Math.round(obj.xp) : 0;

  return {
    unlockedLevel,
    levelStars,
    xp,
    currentLevel,
    currentChallengeIdx,
    hasStartedLevel:
      Boolean(obj.hasStartedLevel) ||
      unlockedLevel > 1 ||
      xp > 0 ||
      currentLevel > 1 ||
      currentChallengeIdx > 0 ||
      Object.keys(levelStars).length > 0,
  };
}

function sanitizeMilestones(raw: unknown, fallbackSetupReady: boolean): LearningMilestones {
  if (!raw || typeof raw !== 'object') {
    return createDefaultMilestones(fallbackSetupReady);
  }
  const obj = raw as Partial<LearningMilestones>;
  return {
    setupReady: Boolean(obj.setupReady) || fallbackSetupReady,
    explored3D: Boolean(obj.explored3D),
    testedLab: Boolean(obj.testedLab),
    studyCompleted: Boolean(obj.studyCompleted),
  };
}

function generateAccountId(name: string): string {
  const slug = name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 24);
  const rand = Math.random().toString(36).slice(2, 7);
  return `${slug || 'learner'}-${Date.now().toString(36)}-${rand}`;
}

export function normalizeAccountName(name: string): string {
  return name.trim().toLowerCase().replace(/\s+/g, ' ');
}

export function loadAccountStore(): {
  accounts: LearnerAccount[];
  activeAccountId: string | null;
} {
  let accounts: LearnerAccount[] = [];
  let activeAccountId: string | null = null;

  try {
    const rawAccounts = localStorage.getItem(ACCOUNTS_STORAGE_KEY);
    if (rawAccounts) {
      const parsed = JSON.parse(rawAccounts);
      if (Array.isArray(parsed)) {
        accounts = parsed
          .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
          .map((item) => {
            const name = typeof item.name === 'string' && item.name.trim() ? item.name.trim() : 'AGI Learner';
            const courseId = isValidCourseId(item.courseId as string) ? (item.courseId as CourseId) : 'foundations';
            const photoDataUrl =
              typeof item.photoDataUrl === 'string' && item.photoDataUrl.startsWith('data:image/')
                ? item.photoDataUrl
                : undefined;
            return {
              id: typeof item.id === 'string' && item.id ? item.id : generateAccountId(name),
              name,
              courseId,
              photoDataUrl,
              setupLocked: true as const,
              createdAt: typeof item.createdAt === 'string' ? item.createdAt : new Date().toISOString(),
              lastActiveAt: typeof item.lastActiveAt === 'string' ? item.lastActiveAt : new Date().toISOString(),
              milestones: sanitizeMilestones(item.milestones, true),
              gameProgress: sanitizeGameProgress(item.gameProgress),
            };
          });
      }
    }

    const storedActiveId = localStorage.getItem(ACTIVE_ACCOUNT_ID_KEY);
    if (storedActiveId && accounts.some((acc) => acc.id === storedActiveId)) {
      activeAccountId = storedActiveId;
    }

    // Non-destructive one-time migration from legacy single-session keys before v1 store exists
    if (!rawAccounts && accounts.length === 0) {
      const legacyName = localStorage.getItem(LEGACY_NAME_KEY)?.trim() ?? '';
      const legacyCourse = localStorage.getItem(LEGACY_COURSE_KEY);

      if (legacyName || isValidCourseId(legacyCourse)) {
        let legacyProgress: unknown = null;
        let legacyMilestones: unknown = null;
        try {
          const gpRaw = localStorage.getItem(LEGACY_GAME_PROGRESS_KEY);
          if (gpRaw) legacyProgress = JSON.parse(gpRaw);
        } catch {
          // Ignore legacy parse errors
        }
        try {
          const msRaw = localStorage.getItem(LEGACY_MILESTONES_KEY);
          if (msRaw) legacyMilestones = JSON.parse(msRaw);
        } catch {
          // Ignore legacy parse errors
        }

        const now = new Date().toISOString();
        const migrated: LearnerAccount = {
          id: generateAccountId(legacyName || 'AGI Learner'),
          name: legacyName || 'AGI Learner',
          courseId: isValidCourseId(legacyCourse) ? legacyCourse : 'foundations',
          setupLocked: true,
          createdAt: now,
          lastActiveAt: now,
          milestones: sanitizeMilestones(legacyMilestones, true),
          gameProgress: sanitizeGameProgress(legacyProgress),
        };
        accounts = [migrated];
        activeAccountId = migrated.id;
        saveAccounts(accounts);
        saveActiveAccountId(activeAccountId);
      }
    }
  } catch {
    // Ignore localStorage access errors
  }

  return { accounts, activeAccountId };
}

export function saveAccounts(accounts: LearnerAccount[]): void {
  try {
    localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(accounts));
  } catch {
    // Ignore storage write errors
  }
}

const SESSION_ACCOUNT_ID_KEY = 'agi_guide_tab_account_id_v1';

export function loadSessionAccountId(accounts: LearnerAccount[]): string | null {
  try {
    const id = window.sessionStorage.getItem(SESSION_ACCOUNT_ID_KEY);
    if (id && accounts.some((acc) => acc.id === id)) {
      return id;
    }
  } catch {
    // Ignore sessionStorage errors
  }
  return null;
}

export function saveSessionAccountId(accountId: string | null): void {
  try {
    if (accountId) {
      window.sessionStorage.setItem(SESSION_ACCOUNT_ID_KEY, accountId);
    } else {
      window.sessionStorage.removeItem(SESSION_ACCOUNT_ID_KEY);
    }
  } catch {
    // Ignore sessionStorage errors
  }
}

export function mergeAccounts(
  localAccounts: LearnerAccount[],
  remoteRawAccounts: unknown[]
): LearnerAccount[] {
  const byId = new Map<string, LearnerAccount>();
  for (const acc of localAccounts) {
    byId.set(acc.id, acc);
  }

  for (const raw of remoteRawAccounts) {
    if (!raw || typeof raw !== 'object') continue;
    const item = raw as Record<string, unknown>;
    const id = typeof item.id === 'string' && item.id ? item.id : null;
    const name = typeof item.name === 'string' && item.name.trim() ? item.name.trim() : null;
    if (!id || !name) continue;

    const remoteCourseId = isValidCourseId(item.courseId as string)
      ? (item.courseId as CourseId)
      : 'foundations';
    const remotePhoto =
      typeof item.photoDataUrl === 'string' && item.photoDataUrl.startsWith('data:image/')
        ? item.photoDataUrl
        : undefined;
    const remoteProgress = sanitizeGameProgress(item.gameProgress);
    const remoteMilestones = sanitizeMilestones(item.milestones, true);
    const remoteLastActive =
      typeof item.lastActiveAt === 'string' ? item.lastActiveAt : new Date().toISOString();
    const remoteCreated =
      typeof item.createdAt === 'string' ? item.createdAt : remoteLastActive;

    const existing = byId.get(id);
    if (!existing) {
      byId.set(id, {
        id,
        name,
        courseId: remoteCourseId,
        photoDataUrl: remotePhoto,
        setupLocked: true,
        createdAt: remoteCreated,
        lastActiveAt: remoteLastActive,
        milestones: remoteMilestones,
        gameProgress: remoteProgress,
      });
    } else {
      const existingTime = Date.parse(existing.lastActiveAt) || 0;
      const remoteTime = Date.parse(remoteLastActive) || 0;
      const mergedStars: Record<number, number> = { ...existing.gameProgress.levelStars };
      for (const [k, v] of Object.entries(remoteProgress.levelStars)) {
        const lvl = Number(k);
        mergedStars[lvl] = Math.max(mergedStars[lvl] ?? 0, v);
      }
      const preferRemote = remoteTime > existingTime;
      const maxUnlocked = Math.max(
        existing.gameProgress.unlockedLevel,
        remoteProgress.unlockedLevel
      );
      byId.set(id, {
        ...existing,
        name: preferRemote ? name : existing.name,
        photoDataUrl: existing.photoDataUrl ?? remotePhoto,
        lastActiveAt: preferRemote ? remoteLastActive : existing.lastActiveAt,
        milestones: {
          setupReady: true,
          explored3D: existing.milestones.explored3D || remoteMilestones.explored3D,
          testedLab: existing.milestones.testedLab || remoteMilestones.testedLab,
          studyCompleted: existing.milestones.studyCompleted || remoteMilestones.studyCompleted,
        },
        gameProgress: {
          unlockedLevel: maxUnlocked,
          levelStars: mergedStars,
          xp: Math.max(existing.gameProgress.xp, remoteProgress.xp),
          currentLevel: preferRemote
            ? remoteProgress.currentLevel
            : existing.gameProgress.currentLevel,
          currentChallengeIdx: preferRemote
            ? remoteProgress.currentChallengeIdx
            : existing.gameProgress.currentChallengeIdx,
          hasStartedLevel:
            Boolean(existing.gameProgress.hasStartedLevel) ||
            Boolean(remoteProgress.hasStartedLevel),
        },
      });
    }
  }

  return Array.from(byId.values()).sort(
    (a, b) => (Date.parse(b.lastActiveAt) || 0) - (Date.parse(a.lastActiveAt) || 0)
  );
}

export function saveActiveAccountId(accountId: string | null): void {
  try {
    if (accountId) {
      localStorage.setItem(ACTIVE_ACCOUNT_ID_KEY, accountId);
    } else {
      localStorage.removeItem(ACTIVE_ACCOUNT_ID_KEY);
    }
  } catch {
    // Ignore storage write errors
  }
}

export function createLearnerAccount(
  name: string,
  courseId: CourseId,
  initialMilestones?: Partial<LearningMilestones>,
  initialProgress?: SavedGameProgress,
  photoDataUrl?: string
): LearnerAccount {
  const now = new Date().toISOString();
  const cleanName = name.trim();
  return {
    id: generateAccountId(cleanName),
    name: cleanName,
    courseId,
    photoDataUrl,
    setupLocked: true,
    createdAt: now,
    lastActiveAt: now,
    milestones: {
      setupReady: true,
      explored3D: Boolean(initialMilestones?.explored3D),
      testedLab: Boolean(initialMilestones?.testedLab),
      studyCompleted: Boolean(initialMilestones?.studyCompleted),
    },
    gameProgress: initialProgress ? sanitizeGameProgress(initialProgress) : createEmptyGameProgress(),
  };
}

export function resizeProfilePhotoFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('Please choose an image file (PNG, JPG, or WebP).'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected photo.'));
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (!result) {
        reject(new Error('Invalid image file.'));
        return;
      }

      const img = new Image();
      img.onerror = () => reject(new Error('Could not load the selected photo.'));
      img.onload = () => {
        const size = 220;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(result);
          return;
        }

        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;

        ctx.fillStyle = '#090d16';
        ctx.fillRect(0, 0, size, size);
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);

        resolve(canvas.toDataURL('image/jpeg', 0.84));
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
  });
}

export function readImageFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('Please choose an image file (PNG, JPG, or WebP).'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected photo.'));
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (!result) {
        reject(new Error('Invalid image file.'));
        return;
      }
      resolve(result);
    };
    reader.readAsDataURL(file);
  });
}
