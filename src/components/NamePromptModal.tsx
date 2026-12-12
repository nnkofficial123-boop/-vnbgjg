import { ChangeEvent, FormEvent, useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Camera,
  Check,
  Lock,
  Pencil,
  ShieldCheck,
  SlidersHorizontal,
  Trash2,
  User,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { COURSES_OF_STUDY, CourseId, getCourseById } from '../data/agiCurriculum';
import { AGI_GAME_LEVELS } from '../data/agiGameLevels';
import {
  getResumePosition,
  LearnerAccount,
  normalizeAccountName,
  readImageFileAsDataUrl,
} from '../utils/accountStorage';
import { ProfilePhotoEditor } from './ProfilePhotoEditor';
import { SiteLogo } from './SiteLogo';

interface NamePromptModalProps {
  isOpen: boolean;
  requireAccessGate?: boolean;
  initialEditAccountId?: string | null;
  savedAccounts: LearnerAccount[];
  activeAccountId: string | null;
  onSelectSavedAccount: (accountId: string) => void;
  onCreateAccount: (name: string, courseId: CourseId, photoDataUrl?: string) => void;
  onUpdateAccountPhoto: (accountId: string, photoDataUrl?: string) => void;
  onUpdateAccountProfile: (accountId: string, name: string, photoDataUrl?: string) => void;
  onDeleteAccount: (accountId: string) => void;
  onClose: () => void;
}

export function NamePromptModal({
  isOpen,
  requireAccessGate = false,
  initialEditAccountId = null,
  savedAccounts,
  activeAccountId,
  onSelectSavedAccount,
  onCreateAccount,
  onUpdateAccountPhoto,
  onUpdateAccountProfile,
  onDeleteAccount,
  onClose,
}: NamePromptModalProps) {
  const [viewMode, setViewMode] = useState<'saved' | 'create'>(
    savedAccounts.length > 0 ? 'saved' : 'create'
  );
  const [nameInput, setNameInput] = useState('');
  const [photoDataUrl, setPhotoDataUrl] = useState<string | undefined>(undefined);
  const [selectedCourseId, setSelectedCourseId] = useState<CourseId | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [editingProfileId, setEditingProfileId] = useState<string | null>(null);
  const [editProfileName, setEditProfileName] = useState('');
  const [editProfilePhoto, setEditProfilePhoto] = useState<string | undefined>(undefined);
  const [editProfileError, setEditProfileError] = useState<string | null>(null);
  const [editingPhotoTarget, setEditingPhotoTarget] = useState<
    | { mode: 'create'; src: string }
    | { mode: 'saved'; accountId: string; src: string }
    | { mode: 'editProfile'; src: string }
    | null
  >(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const createPhotoInputRef = useRef<HTMLInputElement>(null);
  const editProfileNameInputRef = useRef<HTMLInputElement>(null);
  const editProfilePhotoInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    setViewMode(savedAccounts.length > 0 ? 'saved' : 'create');
    setNameInput('');
    setPhotoDataUrl(undefined);
    setSelectedCourseId(null);
    setErrorMsg(null);
    setConfirmDeleteId(null);
    setEditingPhotoTarget(null);

    const editTarget = initialEditAccountId
      ? savedAccounts.find((acc) => acc.id === initialEditAccountId) ?? null
      : null;
    if (editTarget) {
      setEditingProfileId(editTarget.id);
      setEditProfileName(editTarget.name);
      setEditProfilePhoto(editTarget.photoDataUrl);
      setEditProfileError(null);
    } else {
      setEditingProfileId(null);
      setEditProfileName('');
      setEditProfilePhoto(undefined);
      setEditProfileError(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, initialEditAccountId]);

  useEffect(() => {
    if (!isOpen) return;
    if (savedAccounts.length > 0 && !nameInput.trim() && !selectedCourseId && !editingProfileId) {
      setViewMode('saved');
    }
  }, [isOpen, savedAccounts.length, nameInput, selectedCourseId, editingProfileId]);

  useEffect(() => {
    if (!isOpen || viewMode !== 'create' || editingPhotoTarget || editingProfileId) return;
    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 50);
    return () => window.clearTimeout(timer);
  }, [isOpen, viewMode, editingPhotoTarget, editingProfileId]);

  useEffect(() => {
    if (!isOpen || !editingProfileId || editingPhotoTarget) return;
    const timer = window.setTimeout(() => {
      editProfileNameInputRef.current?.focus();
    }, 50);
    return () => window.clearTimeout(timer);
  }, [isOpen, editingProfileId, editingPhotoTarget]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (editingPhotoTarget) {
          setEditingPhotoTarget(null);
        } else if (editingProfileId && !initialEditAccountId) {
          setEditingProfileId(null);
        } else if (!requireAccessGate) {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, editingPhotoTarget, editingProfileId, initialEditAccountId, requireAccessGate, onClose]);

  if (!isOpen) {
    return null;
  }

  const normalizedInput = normalizeAccountName(nameInput);
  const duplicateAccount = normalizedInput
    ? savedAccounts.find((acc) => normalizeAccountName(acc.name) === normalizedInput) ?? null
    : null;

  const handleCreatePhotoChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      const rawUrl = await readImageFileAsDataUrl(file);
      setErrorMsg(null);
      setEditingPhotoTarget({ mode: 'create', src: rawUrl });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to process photo.');
    }
  };

  const handleSavedAccountPhotoChange = async (
    accountId: string,
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      const rawUrl = await readImageFileAsDataUrl(file);
      setErrorMsg(null);
      setEditingPhotoTarget({ mode: 'saved', accountId, src: rawUrl });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to update photo.');
    }
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = nameInput.trim();
    if (!trimmed) {
      setErrorMsg('Please enter your name before clicking Enter.');
      inputRef.current?.focus();
      return;
    }
    if (duplicateAccount) {
      setErrorMsg(
        `An account for "${duplicateAccount.name}" already exists. Select it from Saved Accounts to enter.`
      );
      return;
    }
    if (!selectedCourseId) {
      setErrorMsg('Please select a course before clicking Enter.');
      return;
    }
    setErrorMsg(null);
    onCreateAccount(trimmed, selectedCourseId, photoDataUrl);
  };

  const editingProfileAccount = editingProfileId
    ? savedAccounts.find((acc) => acc.id === editingProfileId) ?? null
    : null;

  const startEditingProfile = (account: LearnerAccount) => {
    setEditingProfileId(account.id);
    setEditProfileName(account.name);
    setEditProfilePhoto(account.photoDataUrl);
    setEditProfileError(null);
  };

  const handleEditProfilePhotoChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      const rawUrl = await readImageFileAsDataUrl(file);
      setEditProfileError(null);
      setEditingPhotoTarget({ mode: 'editProfile', src: rawUrl });
    } catch (err) {
      setEditProfileError(err instanceof Error ? err.message : 'Unable to process photo.');
    }
  };

  const handleSaveEditedProfile = (event: FormEvent) => {
    event.preventDefault();
    if (!editingProfileAccount) return;
    const trimmed = editProfileName.trim();
    if (!trimmed) {
      setEditProfileError('Please enter a name.');
      editProfileNameInputRef.current?.focus();
      return;
    }
    const normalized = normalizeAccountName(trimmed);
    const conflict = savedAccounts.find(
      (acc) => acc.id !== editingProfileAccount.id && normalizeAccountName(acc.name) === normalized
    );
    if (conflict) {
      setEditProfileError(`Another saved account already uses the name "${conflict.name}".`);
      return;
    }
    onUpdateAccountProfile(editingProfileAccount.id, trimmed, editProfilePhoto);
    if (initialEditAccountId) {
      onClose();
    } else {
      setEditingProfileId(null);
      setEditProfileError(null);
    }
  };

  const canEnterNewAccount =
    nameInput.trim().length > 0 && selectedCourseId !== null && !duplicateAccount;

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center overflow-y-auto px-4 py-6 ${
        requireAccessGate ? 'bg-[#090d16]/95 backdrop-blur-md' : 'bg-[#090d16]/85 backdrop-blur-sm'
      }`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcome-setup-title"
    >
      <div className="blue-backlight-strong w-full max-w-2xl rounded-xl border border-sky-400/40 bg-[#111827] p-6 sm:p-7">
        <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <div className="mb-2.5">
              <SiteLogo size="md" subtitle="Artificial General Intelligence Education" />
            </div>
            <p className="text-xs font-medium text-sky-400">
              {editingProfileAccount
                ? 'Edit Learner Profile'
                : requireAccessGate
                  ? 'Site Access Required'
                  : savedAccounts.length > 0
                    ? 'Saved Learner Accounts'
                    : 'One-Time Account Setup'}
            </p>
            <h2
              id="welcome-setup-title"
              className="mt-1 font-display text-2xl font-semibold text-slate-50"
            >
              {editingProfileAccount
                ? 'Edit Name & Profile Picture'
                : viewMode === 'saved' && savedAccounts.length > 0
                  ? 'Select Your Account to Enter'
                  : 'Enter Your Name & Select a Course'}
            </h2>
          </div>

          {!requireAccessGate && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close setup dialog"
              className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-white/10 bg-[#0b1120] text-slate-400 transition-colors hover:border-white/25 hover:text-slate-100 focus-visible:outline-2 focus-visible:outline-sky-400"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Inline Profile Photo Editor View */}
        {editingPhotoTarget ? (
          <ProfilePhotoEditor
            sourceImageUrl={editingPhotoTarget.src}
            onSave={(editedDataUrl) => {
              if (editingPhotoTarget.mode === 'create') {
                setPhotoDataUrl(editedDataUrl);
              } else if (editingPhotoTarget.mode === 'editProfile') {
                setEditProfilePhoto(editedDataUrl);
              } else {
                onUpdateAccountPhoto(editingPhotoTarget.accountId, editedDataUrl);
              }
              setEditingPhotoTarget(null);
            }}
            onCancel={() => setEditingPhotoTarget(null)}
          />
        ) : editingProfileAccount ? (
          <form onSubmit={handleSaveEditedProfile} className="mt-5 space-y-5">
            <div className="flex flex-col gap-5 rounded-xl border border-sky-400/25 bg-[#0b1120] p-5 sm:flex-row sm:items-center">
              <div className="flex items-center gap-4">
                <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-sky-400/70 bg-[#111827] text-sky-300 shadow-[0_0_24px_rgba(56,189,248,0.4)]">
                  {editProfilePhoto ? (
                    <img
                      src={editProfilePhoto}
                      alt={`${editProfileName || editingProfileAccount.name} profile`}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="font-display text-2xl font-bold uppercase">
                      {(editProfileName.trim() || editingProfileAccount.name).slice(0, 1)}
                    </span>
                  )}
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-semibold text-slate-200">Profile Picture</p>
                  <input
                    ref={editProfilePhotoInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleEditProfilePhotoChange}
                    className="sr-only"
                  />
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => editProfilePhotoInputRef.current?.click()}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-sky-400/45 bg-[#13223b] px-3 py-1.5 text-xs font-semibold text-sky-200 transition-colors hover:border-sky-300 hover:bg-sky-400/20"
                    >
                      <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{editProfilePhoto ? 'Change Photo' : 'Upload Photo'}</span>
                    </button>
                    {editProfilePhoto && (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            setEditingPhotoTarget({ mode: 'editProfile', src: editProfilePhoto })
                          }
                          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-sky-400/35 bg-[#111827] px-3 py-1.5 text-xs font-medium text-sky-200 hover:border-sky-300"
                        >
                          <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Crop &amp; Edit Photo</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditProfilePhoto(undefined)}
                          className="min-h-[36px] rounded-lg border border-white/10 bg-[#111827] px-3 py-1.5 text-xs text-slate-300 hover:border-rose-400/50 hover:text-rose-200"
                        >
                          Remove Photo
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div>
              <label
                htmlFor="edit-profile-name-input"
                className="block text-xs font-medium text-slate-300"
              >
                Display Name
              </label>
              <input
                ref={editProfileNameInputRef}
                id="edit-profile-name-input"
                type="text"
                maxLength={40}
                value={editProfileName}
                onChange={(e) => {
                  setEditProfileName(e.target.value);
                  if (editProfileError) setEditProfileError(null);
                }}
                placeholder="Enter your name"
                className="mt-2 min-h-[44px] w-full rounded-lg border border-white/15 bg-[#0b1120] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
              />
              <p className="mt-1.5 text-[11px] text-slate-400">
                Course Track: {getCourseById(editingProfileAccount.courseId).title}
              </p>
            </div>

            {editProfileError && (
              <p role="alert" className="text-xs font-medium text-rose-300">
                {editProfileError}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-white/10 pt-4">
              <button
                type="button"
                onClick={() => {
                  if (initialEditAccountId) {
                    onClose();
                  } else {
                    setEditingProfileId(null);
                    setEditProfileError(null);
                  }
                }}
                className="min-h-[42px] rounded-lg border border-white/15 bg-[#0b1120] px-4 py-2 text-xs font-medium text-slate-300 transition-colors hover:border-white/30 hover:text-white"
              >
                {initialEditAccountId ? 'Cancel' : 'Back to Accounts'}
              </button>
              <button
                type="submit"
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg bg-sky-400 px-5 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-sky-300"
              >
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Save Name &amp; Photo</span>
              </button>
            </div>
          </form>
        ) : (
          <>
        {/* Mode Switcher when at least 1 saved account exists */}
        {savedAccounts.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setViewMode('saved');
                setErrorMsg(null);
              }}
              className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors ${
                viewMode === 'saved'
                  ? 'border-sky-400 bg-sky-400/15 text-sky-200'
                  : 'border-white/10 bg-[#0b1120] text-slate-300 hover:border-white/25'
              }`}
            >
              <Users className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Saved Accounts ({savedAccounts.length})</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setViewMode('create');
                setErrorMsg(null);
              }}
              className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors ${
                viewMode === 'create'
                  ? 'border-sky-400 bg-sky-400/15 text-sky-200'
                  : 'border-white/10 bg-[#0b1120] text-slate-300 hover:border-white/25'
              }`}
            >
              <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>New Learner Account</span>
            </button>
          </div>
        )}

        {/* Saved Accounts List (1-Click Restore + Profile Photo Setting + Delete) */}
        {viewMode === 'saved' && savedAccounts.length > 0 && (
          <div className="mt-5 space-y-4">
            <div className="flex items-start gap-2.5 rounded-lg border border-sky-400/25 bg-[#0b1324] px-3.5 py-2.5 text-xs text-slate-300">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" aria-hidden="true" />
              <span>
                Welcome back! Click <strong className="text-sky-300">Continue</strong> on your
                saved account to resume right from the level you were previously playing.
              </span>
            </div>

            {errorMsg && (
              <p role="alert" className="text-xs font-medium text-rose-300">
                {errorMsg}
              </p>
            )}

            <div className="max-h-[340px] space-y-2.5 overflow-y-auto pr-1">
              {savedAccounts.map((account) => {
                const course = getCourseById(account.courseId);
                const isCurrent = account.id === activeAccountId;
                const stars = Object.values(account.gameProgress.levelStars).reduce(
                  (sum, v) => sum + v,
                  0
                );
                const maxStars = AGI_GAME_LEVELS.length * 3;
                const resume = getResumePosition(account.gameProgress);
                const photoInputId = `saved-photo-input-${account.id}`;

                return (
                  <div
                    key={account.id}
                    className={`flex flex-wrap items-center justify-between gap-3 rounded-lg border p-4 transition-colors ${
                      isCurrent
                        ? 'border-sky-400/70 bg-[#152238]'
                        : 'border-white/10 bg-[#0b1120] hover:border-sky-400/40'
                    }`}
                  >
                    <div className="flex min-w-0 flex-1 items-center gap-3.5">
                      {/* Profile Photo Avatar with Quick Set/Change Button */}
                      <div className="relative shrink-0">
                        <div className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-full border-2 border-sky-400/60 bg-[#0d1629] text-sky-300 shadow-[0_0_16px_rgba(56,189,248,0.3)]">
                          {account.photoDataUrl ? (
                            <img
                              src={account.photoDataUrl}
                              alt={`${account.name} profile`}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <span className="font-display text-lg font-bold uppercase">
                              {account.name.slice(0, 1)}
                            </span>
                          )}
                        </div>
                        <label
                          htmlFor={photoInputId}
                          title={account.photoDataUrl ? 'Change profile photo' : 'Set profile photo'}
                          className="absolute -right-1 -bottom-1 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border border-sky-300 bg-sky-400 text-slate-950 transition-colors hover:bg-sky-300"
                        >
                          <Camera className="h-3 w-3" aria-hidden="true" />
                          <span className="sr-only">
                            {account.photoDataUrl ? 'Change profile photo' : 'Set profile photo'}
                          </span>
                        </label>
                        <input
                          id={photoInputId}
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleSavedAccountPhotoChange(account.id, e)}
                          className="sr-only"
                        />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-display text-base font-semibold text-slate-50">
                            {account.name}
                          </span>
                          <span className="inline-flex items-center gap-1 rounded border border-sky-400/30 bg-sky-400/10 px-2 py-0.5 text-[11px] font-medium text-sky-300">
                            <Lock className="h-3 w-3" aria-hidden="true" />
                            <span>Setup Locked (1x)</span>
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-sky-300/90">
                          Learn Track: {course.title}
                        </p>
                        <p className="mt-1 font-mono text-[11px] text-slate-400 tabular-nums">
                          Level {account.gameProgress.unlockedLevel}/{AGI_GAME_LEVELS.length} ·{' '}
                          {stars}/{maxStars} Stars · {account.gameProgress.xp} XP
                          {resume.hasProgress
                            ? ` · Resume Level ${resume.levelNumber}${
                                resume.challengeIdx > 0
                                  ? ` (Mission ${resume.challengeIdx + 1})`
                                  : ''
                              }`
                            : ''}
                        </p>
                        <div className="mt-1.5 flex flex-wrap items-center gap-3 text-[11px]">
                          <button
                            type="button"
                            onClick={() => startEditingProfile(account)}
                            className="inline-flex items-center gap-1 font-medium text-sky-300 hover:text-sky-200"
                          >
                            <Pencil className="h-3 w-3" aria-hidden="true" />
                            <span>Edit name &amp; photo</span>
                          </button>
                          <label
                            htmlFor={photoInputId}
                            className="cursor-pointer font-medium text-sky-300 underline decoration-sky-500/50 underline-offset-2 hover:text-sky-200"
                          >
                            {account.photoDataUrl ? 'Change photo' : 'Set profile photo'}
                          </label>
                          {account.photoDataUrl && (
                            <>
                              <button
                                type="button"
                                onClick={() =>
                                  setEditingPhotoTarget({
                                    mode: 'saved',
                                    accountId: account.id,
                                    src: account.photoDataUrl!,
                                  })
                                }
                                className="inline-flex items-center gap-1 font-medium text-sky-300 hover:text-sky-200"
                              >
                                <SlidersHorizontal className="h-3 w-3" aria-hidden="true" />
                                <span>Crop photo</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => onUpdateAccountPhoto(account.id, undefined)}
                                className="font-medium text-slate-400 hover:text-rose-300"
                              >
                                Remove photo
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {confirmDeleteId === account.id ? (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              setConfirmDeleteId(null);
                              onDeleteAccount(account.id);
                            }}
                            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-rose-400/70 bg-rose-500/20 px-3.5 py-2 text-xs font-semibold text-rose-200 transition-colors hover:bg-rose-500/35 whitespace-nowrap"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Confirm Delete</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="inline-flex min-h-[40px] items-center rounded-lg border border-white/15 bg-[#111827] px-3 py-2 text-xs font-medium text-slate-300 transition-colors hover:border-white/30 hover:text-white whitespace-nowrap"
                          >
                            Cancel
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => startEditingProfile(account)}
                            aria-label={`Edit ${account.name} name and photo`}
                            title="Edit name and profile picture"
                            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-sky-400/35 bg-[#13223b] px-3 py-2 text-xs font-medium text-sky-200 transition-colors hover:border-sky-300 hover:bg-sky-400/20 whitespace-nowrap"
                          >
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(account.id)}
                            aria-label={`Delete ${account.name} account`}
                            title={`Delete ${account.name} account`}
                            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-white/15 bg-[#111827] px-3 py-2 text-xs font-medium text-slate-300 transition-colors hover:border-rose-400/60 hover:bg-rose-500/15 hover:text-rose-200 whitespace-nowrap"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Delete</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onSelectSavedAccount(account.id)}
                            title={
                              resume.hasProgress
                                ? `Continue from Level ${resume.levelNumber}`
                                : 'Continue with this saved account'
                            }
                            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-sky-400 px-4 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-sky-300 whitespace-nowrap"
                          >
                            <span>{isCurrent ? 'Active · Continue' : 'Continue'}</span>
                            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {!requireAccessGate && activeAccountId && (
              <div className="flex items-center justify-end border-t border-white/10 pt-4">
                <button
                  type="button"
                  onClick={onClose}
                  className="min-h-[42px] rounded-lg border border-white/15 bg-[#0b1120] px-4 py-2 text-xs font-medium text-slate-300 transition-colors hover:border-white/30 hover:text-white"
                >
                  Keep Current Session
                </button>
              </div>
            )}
          </div>
        )}

        {/* Create New Account (One-Time Setup + Profile Photo Setting) */}
        {(viewMode === 'create' || savedAccounts.length === 0) && (
          <form onSubmit={handleSubmit} className="mt-5 space-y-5">
            <div className="flex items-start gap-2.5 rounded-lg border border-sky-400/25 bg-[#0b1324] px-3.5 py-2.5 text-xs text-slate-300">
              <Lock className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" aria-hidden="true" />
              <span>
                Set your profile photo, name, and learn options once. Your account stays safely
                saved—closing or signing out will never remove your progress.
              </span>
            </div>

            {/* Profile Photo + Name Row */}
            <div className="flex flex-col gap-4 rounded-xl border border-white/10 bg-[#0b1120] p-4 sm:flex-row sm:items-center">
              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-sky-400/60 bg-[#111827] text-sky-300 shadow-[0_0_20px_rgba(56,189,248,0.35)]">
                  {photoDataUrl ? (
                    <img
                      src={photoDataUrl}
                      alt="Selected profile preview"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <User className="h-7 w-7 text-sky-400/80" aria-hidden="true" />
                  )}
                </div>

                <div className="space-y-1.5">
                  <p className="text-xs font-semibold text-slate-200">
                    Profile Photo <span className="font-normal text-slate-400">(optional)</span>
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      ref={createPhotoInputRef}
                      id="create-profile-photo-input"
                      type="file"
                      accept="image/*"
                      onChange={handleCreatePhotoChange}
                      className="sr-only"
                    />
                    <button
                      type="button"
                      onClick={() => createPhotoInputRef.current?.click()}
                      className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-sky-400/45 bg-[#13223b] px-3 py-1.5 text-xs font-semibold text-sky-200 transition-colors hover:border-sky-300 hover:bg-sky-400/20"
                    >
                      <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{photoDataUrl ? 'Change Photo' : 'Set Profile Photo'}</span>
                    </button>
                    {photoDataUrl && (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            setEditingPhotoTarget({ mode: 'create', src: photoDataUrl })
                          }
                          className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-sky-400/35 bg-[#111827] px-2.5 py-1.5 text-xs font-medium text-sky-200 hover:border-sky-300"
                        >
                          <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setPhotoDataUrl(undefined)}
                          className="min-h-[34px] rounded-lg border border-white/10 bg-[#111827] px-2.5 py-1.5 text-xs text-slate-300 hover:border-rose-400/50 hover:text-rose-200"
                        >
                          Remove
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* Name Field */}
              <div className="flex-1">
                <label htmlFor="learner-name-input" className="block text-xs font-medium text-slate-300">
                  Your name <span className="text-sky-400">(set once for this account)</span>
                </label>
                <input
                  ref={inputRef}
                  id="learner-name-input"
                  type="text"
                  maxLength={40}
                  value={nameInput}
                  onChange={(e) => {
                    setNameInput(e.target.value);
                    if (errorMsg) setErrorMsg(null);
                  }}
                  placeholder="Enter your name (e.g. Alex)"
                  className="mt-2 min-h-[44px] w-full rounded-lg border border-white/15 bg-[#111827] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
                />
              </div>
            </div>

            {duplicateAccount && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-400/40 bg-amber-500/10 p-3 text-xs text-amber-100">
                <span>
                  <strong>{duplicateAccount.name}</strong> already selected{' '}
                  <strong>{getCourseById(duplicateAccount.courseId).title}</strong>. You only set
                  learn options once per account.
                </span>
                  <button
                  type="button"
                  onClick={() => onSelectSavedAccount(duplicateAccount.id)}
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-md bg-sky-400 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-sky-300 whitespace-nowrap"
                >
                  <span>Continue as {duplicateAccount.name}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            )}

            {errorMsg && !duplicateAccount && (
              <p role="alert" className="text-xs font-medium text-rose-300">
                {errorMsg}
              </p>
            )}

            {/* Course of Study Option */}
            <div>
              <p className="text-xs font-medium text-slate-300">
                Select a course <span className="text-sky-400">(required · locked once saved)</span>
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Choose your study track before entering the site.
              </p>

              <div
                className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2"
                role="radiogroup"
                aria-label="Course of study"
              >
                {COURSES_OF_STUDY.map((course) => {
                  const isSelected = selectedCourseId === course.id;
                  return (
                    <button
                      key={course.id}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() => {
                        setSelectedCourseId(course.id);
                        if (errorMsg) setErrorMsg(null);
                      }}
                      className={`flex flex-col justify-between rounded-lg border p-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-sky-400 ${
                        isSelected
                          ? 'border-sky-400 bg-[#152238]'
                          : 'border-white/10 bg-[#0b1120] hover:border-white/25'
                      }`}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <span className="font-display text-sm font-semibold text-slate-50">
                            {course.title}
                          </span>
                          <span
                            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                              isSelected
                                ? 'border-sky-400 bg-sky-400 text-slate-950'
                                : 'border-white/20 bg-transparent'
                            }`}
                          >
                            {isSelected && <Check className="h-3 w-3" aria-hidden="true" />}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-sky-300/90">
                          {course.audience} · {course.estimatedTime}
                        </p>
                        <p className="mt-2 text-xs leading-relaxed text-slate-400">
                          {course.description}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
              <div className="flex flex-wrap items-center gap-3 text-xs">
                <span
                  className={`inline-flex items-center gap-1 ${
                    nameInput.trim() ? 'text-emerald-300' : 'text-slate-400'
                  }`}
                >
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>1. Enter name</span>
                </span>
                <span
                  className={`inline-flex items-center gap-1 ${
                    selectedCourseId ? 'text-emerald-300' : 'text-slate-400'
                  }`}
                >
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>2. Select course</span>
                </span>
              </div>

              <div className="flex items-center gap-2.5">
                {!requireAccessGate && activeAccountId && (
                  <button
                    type="button"
                    onClick={onClose}
                    className="min-h-[44px] rounded-lg border border-white/15 bg-[#0b1120] px-4 py-2 text-xs font-medium text-slate-300 transition-colors hover:border-white/30 hover:text-white whitespace-nowrap focus-visible:outline-2 focus-visible:outline-sky-400"
                  >
                    Cancel
                  </button>
                )}
                <button
                  type="submit"
                  disabled={!canEnterNewAccount}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-sky-400 px-6 py-2 text-sm font-semibold text-slate-950 transition-colors hover:bg-sky-300 disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-sky-300"
                >
                  <span>Enter</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </form>
        )}
          </>
        )}
      </div>
    </div>
  );
}
