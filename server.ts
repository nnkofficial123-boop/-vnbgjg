import express from 'express';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';
const DATA_DIR = path.resolve(__dirname, '.data');
const DATA_FILE = path.join(DATA_DIR, 'site-views.json');
const ACCOUNTS_FILE = path.join(DATA_DIR, 'learner-accounts.json');
const ACTIVE_WINDOW_MS = 5 * 60 * 1000;
const MAX_STORED_VISITORS = 500;
const MAX_STORED_ACCOUNTS = 300;

interface VisitorRecord {
  visitorId: string;
  learnerName: string | null;
  courseTitle: string | null;
  photoDataUrl: string | null;
  views: number;
  firstSeenAt: number;
  lastSeenAt: number;
}

interface ViewsStore {
  totalViews: number;
  visitors: Record<string, VisitorRecord>;
}

interface StoredGameProgress {
  unlockedLevel: number;
  levelStars: Record<number, number>;
  xp: number;
  currentLevel: number;
  currentChallengeIdx: number;
  hasStartedLevel?: boolean;
}

interface StoredMilestones {
  setupReady: boolean;
  explored3D: boolean;
  testedLab: boolean;
  studyCompleted: boolean;
}

interface StoredAccount {
  id: string;
  name: string;
  courseId: string;
  photoDataUrl?: string;
  setupLocked: true;
  createdAt: string;
  lastActiveAt: string;
  milestones: StoredMilestones;
  gameProgress: StoredGameProgress;
}

let store: ViewsStore = {
  totalViews: 0,
  visitors: {},
};

let accountsMap: Record<string, StoredAccount> = {};

let writePending: Promise<void> = Promise.resolve();
let accountsWritePending: Promise<void> = Promise.resolve();

function sanitizeVisitorId(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const cleaned = raw.trim().replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
  return cleaned.length >= 6 ? cleaned : null;
}

function sanitizeText(raw: unknown, maxLen: number): string | null {
  if (typeof raw !== 'string') return null;
  const cleaned = raw.replace(/\s+/g, ' ').trim().slice(0, maxLen);
  return cleaned.length > 0 ? cleaned : null;
}

function sanitizePhotoDataUrl(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  if (raw.length > 350_000) return null;
  if (!/^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/.test(raw)) {
    return null;
  }
  return raw;
}

async function loadStore(): Promise<void> {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    const raw = await fs.readFile(DATA_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<ViewsStore>;
    if (
      parsed &&
      typeof parsed.totalViews === 'number' &&
      Number.isFinite(parsed.totalViews) &&
      parsed.visitors &&
      typeof parsed.visitors === 'object'
    ) {
      const cleanVisitors: Record<string, VisitorRecord> = {};
      for (const [id, rec] of Object.entries(parsed.visitors)) {
        const validId = sanitizeVisitorId(id);
        if (!validId || !rec || typeof rec !== 'object') continue;
        cleanVisitors[validId] = {
          visitorId: validId,
          learnerName: sanitizeText(rec.learnerName, 40),
          courseTitle: sanitizeText(rec.courseTitle, 80),
          photoDataUrl: sanitizePhotoDataUrl(rec.photoDataUrl),
          views: typeof rec.views === 'number' && rec.views >= 1 ? Math.round(rec.views) : 1,
          firstSeenAt: typeof rec.firstSeenAt === 'number' ? rec.firstSeenAt : Date.now(),
          lastSeenAt: typeof rec.lastSeenAt === 'number' ? rec.lastSeenAt : Date.now(),
        };
      }
      store = {
        totalViews: Math.max(0, Math.round(parsed.totalViews)),
        visitors: cleanVisitors,
      };
    }
  } catch {
    // First run or missing store file starts cleanly at zero real views
  }
}

function persistStore(): Promise<void> {
  writePending = writePending.then(async () => {
    try {
      await fs.mkdir(DATA_DIR, { recursive: true });
      const tmpPath = `${DATA_FILE}.tmp`;
      await fs.writeFile(tmpPath, JSON.stringify(store, null, 2), 'utf8');
      await fs.rename(tmpPath, DATA_FILE);
    } catch {
      // Ignore transient disk write errors
    }
  });
  return writePending;
}

function pruneVisitorsIfNeeded(): void {
  const entries = Object.values(store.visitors);
  if (entries.length <= MAX_STORED_VISITORS) return;
  entries.sort((a, b) => b.lastSeenAt - a.lastSeenAt);
  const kept: Record<string, VisitorRecord> = {};
  for (const item of entries.slice(0, MAX_STORED_VISITORS)) {
    kept[item.visitorId] = item;
  }
  store.visitors = kept;
}

function sanitizeStoredAccount(raw: unknown): StoredAccount | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const id = sanitizeVisitorId(obj.id);
  const name = sanitizeText(obj.name, 40);
  const courseId = sanitizeText(obj.courseId, 40);
  if (!id || !name || !courseId) return null;

  const msRaw = (obj.milestones ?? {}) as Record<string, unknown>;
  const gpRaw = (obj.gameProgress ?? {}) as Record<string, unknown>;
  const levelStars: Record<number, number> = {};
  if (gpRaw.levelStars && typeof gpRaw.levelStars === 'object') {
    for (const [k, v] of Object.entries(gpRaw.levelStars as Record<string, unknown>)) {
      const lvl = Number(k);
      const stars = Number(v);
      if (Number.isInteger(lvl) && lvl >= 1 && lvl <= 5 && Number.isFinite(stars)) {
        levelStars[lvl] = Math.max(0, Math.min(3, Math.round(stars)));
      }
    }
  }
  const unlockedLevel =
    typeof gpRaw.unlockedLevel === 'number' && gpRaw.unlockedLevel >= 1
      ? Math.min(5, Math.round(gpRaw.unlockedLevel))
      : 1;
  const rawCurrent =
    typeof gpRaw.currentLevel === 'number' && gpRaw.currentLevel >= 1
      ? Math.round(gpRaw.currentLevel)
      : unlockedLevel;
  const currentLevel = Math.max(1, Math.min(rawCurrent, unlockedLevel));
  const rawChallenge =
    typeof gpRaw.currentChallengeIdx === 'number' && gpRaw.currentChallengeIdx >= 0
      ? Math.round(gpRaw.currentChallengeIdx)
      : 0;

  const cleanPhoto = sanitizePhotoDataUrl(obj.photoDataUrl);

  return {
    id,
    name,
    courseId,
    ...(cleanPhoto ? { photoDataUrl: cleanPhoto } : {}),
    setupLocked: true,
    createdAt: typeof obj.createdAt === 'string' ? obj.createdAt : new Date().toISOString(),
    lastActiveAt: typeof obj.lastActiveAt === 'string' ? obj.lastActiveAt : new Date().toISOString(),
    milestones: {
      setupReady: msRaw.setupReady !== false,
      explored3D: Boolean(msRaw.explored3D),
      testedLab: Boolean(msRaw.testedLab),
      studyCompleted: Boolean(msRaw.studyCompleted),
    },
    gameProgress: {
      unlockedLevel,
      levelStars,
      xp: typeof gpRaw.xp === 'number' && gpRaw.xp >= 0 ? Math.round(gpRaw.xp) : 0,
      currentLevel,
      currentChallengeIdx: Math.min(20, rawChallenge),
      hasStartedLevel: Boolean(gpRaw.hasStartedLevel),
    },
  };
}

async function loadAccountsStore(): Promise<void> {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    const raw = await fs.readFile(ACCOUNTS_FILE, 'utf8');
    const parsed = JSON.parse(raw) as unknown;
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      const next: Record<string, StoredAccount> = {};
      for (const value of Object.values(parsed as Record<string, unknown>)) {
        const clean = sanitizeStoredAccount(value);
        if (clean) next[clean.id] = clean;
      }
      accountsMap = next;
    }
  } catch {
    // First run starts cleanly with no saved accounts
  }
}

function persistAccountsStore(): Promise<void> {
  accountsWritePending = accountsWritePending.then(async () => {
    try {
      await fs.mkdir(DATA_DIR, { recursive: true });
      const tmpPath = `${ACCOUNTS_FILE}.tmp`;
      await fs.writeFile(tmpPath, JSON.stringify(accountsMap, null, 2), 'utf8');
      await fs.rename(tmpPath, ACCOUNTS_FILE);
    } catch {
      // Ignore transient disk write errors
    }
  });
  return accountsWritePending;
}

function pruneAccountsIfNeeded(): void {
  const entries = Object.values(accountsMap);
  if (entries.length <= MAX_STORED_ACCOUNTS) return;
  entries.sort((a, b) => Date.parse(b.lastActiveAt) - Date.parse(a.lastActiveAt));
  const kept: Record<string, StoredAccount> = {};
  for (const acc of entries.slice(0, MAX_STORED_ACCOUNTS)) {
    kept[acc.id] = acc;
  }
  accountsMap = kept;
}

function buildPublicSummary() {
  const now = Date.now();
  const allVisitors = Object.values(store.visitors).sort((a, b) => b.lastSeenAt - a.lastSeenAt);
  const activeNowCount = allVisitors.filter((v) => now - v.lastSeenAt <= ACTIVE_WINDOW_MS).length;
  const namedLearnersCount = allVisitors.filter((v) => Boolean(v.learnerName)).length;

  const recentUsers = allVisitors.slice(0, 12).map((v) => ({
    id: v.visitorId,
    displayName: v.learnerName ?? 'Guest Visitor',
    isSignedIn: Boolean(v.learnerName),
    courseTitle: v.courseTitle,
    photoDataUrl: v.photoDataUrl ?? null,
    views: v.views,
    isActiveNow: now - v.lastSeenAt <= ACTIVE_WINDOW_MS,
    lastSeenAt: v.lastSeenAt,
  }));

  return {
    totalViews: store.totalViews,
    uniqueVisitorsCount: allVisitors.length,
    activeNowCount,
    namedLearnersCount,
    recentUsers,
  };
}

async function startServer() {
  await Promise.all([loadStore(), loadAccountsStore()]);

  const app = express();
  app.use(express.json({ limit: '512kb' }));

  app.get('/api/views', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json(buildPublicSummary());
  });

  app.post('/api/views/hit', async (req, res) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const visitorId = sanitizeVisitorId(body.visitorId);
    if (!visitorId) {
      res.status(400).json({ error: 'Valid visitorId is required' });
      return;
    }

    const now = Date.now();
    const countView = Boolean(body.countView);
    const hasLearnerField = Object.prototype.hasOwnProperty.call(body, 'learnerName');
    const hasCourseField = Object.prototype.hasOwnProperty.call(body, 'courseTitle');
    const hasPhotoField = Object.prototype.hasOwnProperty.call(body, 'photoDataUrl');
    const learnerName = hasLearnerField ? sanitizeText(body.learnerName, 40) : undefined;
    const courseTitle = hasCourseField ? sanitizeText(body.courseTitle, 80) : undefined;
    const photoDataUrl = hasPhotoField ? sanitizePhotoDataUrl(body.photoDataUrl) : undefined;

    const existing = store.visitors[visitorId];
    if (!existing) {
      const initialViews = countView ? 1 : 0;
      if (countView) {
        store.totalViews += 1;
      }
      store.visitors[visitorId] = {
        visitorId,
        learnerName: learnerName ?? null,
        courseTitle: courseTitle ?? null,
        photoDataUrl: photoDataUrl ?? null,
        views: Math.max(1, initialViews),
        firstSeenAt: now,
        lastSeenAt: now,
      };
    } else {
      if (countView) {
        store.totalViews += 1;
        existing.views += 1;
      }
      if (hasLearnerField) {
        existing.learnerName = learnerName ?? null;
      }
      if (hasCourseField) {
        existing.courseTitle = courseTitle ?? null;
      }
      if (hasPhotoField) {
        existing.photoDataUrl = photoDataUrl ?? null;
      }
      existing.lastSeenAt = now;
    }

    pruneVisitorsIfNeeded();
    await persistStore();

    res.setHeader('Cache-Control', 'no-store');
    res.json(buildPublicSummary());
  });

  app.get('/api/accounts', (_req, res) => {
    const list = Object.values(accountsMap).sort(
      (a, b) => Date.parse(b.lastActiveAt) - Date.parse(a.lastActiveAt)
    );
    res.setHeader('Cache-Control', 'no-store');
    res.json({ accounts: list });
  });

  app.post('/api/accounts/sync', async (req, res) => {
    const clean = sanitizeStoredAccount(req.body);
    if (!clean) {
      res.status(400).json({ error: 'Invalid account payload' });
      return;
    }
    accountsMap[clean.id] = clean;
    pruneAccountsIfNeeded();
    await persistAccountsStore();
    res.setHeader('Cache-Control', 'no-store');
    res.json({ ok: true, account: clean });
  });

  app.delete('/api/accounts/:id', async (req, res) => {
    const id = sanitizeVisitorId(req.params.id);
    if (!id) {
      res.status(400).json({ error: 'Invalid account id' });
      return;
    }
    delete accountsMap[id];
    await persistAccountsStore();
    res.setHeader('Cache-Control', 'no-store');
    res.json({ ok: true });
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
