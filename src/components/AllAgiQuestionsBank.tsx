import { useMemo, useState } from 'react';
import { BookOpenCheck, CheckCircle2, Eye, EyeOff, HelpCircle, Search, XCircle } from 'lucide-react';
import { COURSES_OF_STUDY, CourseOfStudy } from '../data/agiCurriculum';
import { AGI_GAME_LEVELS } from '../data/agiGameLevels';

type QuestionCategory =
  | 'all'
  | 'your-course'
  | 'foundations'
  | 'technical'
  | 'tools'
  | 'safety'
  | 'society';

interface BankQuestionOption {
  id: string;
  text: string;
  isCorrect: boolean;
  feedback: string;
}

interface BankQuestion {
  id: string;
  category: Exclude<QuestionCategory, 'all' | 'your-course'>;
  isCurrentCourse: boolean;
  sourceLabel: string;
  topic: string;
  question: string;
  options: BankQuestionOption[];
}

const TOOL_QUESTIONS: BankQuestion[] = [
  {
    id: 'tool-q1',
    category: 'tools',
    isCurrentCourse: false,
    sourceLabel: 'Top AGI Tools',
    topic: 'Reasoning Models',
    question:
      'What makes reasoning models like OpenAI o1 / o3 and DeepSeek-R1 different from standard instant-reply AI?',
    options: [
      {
        id: 'A',
        text: 'They pause to think step-by-step (Chain-of-Thought) and verify logic before outputting the final answer',
        isCorrect: true,
        feedback:
          'Correct! Pausing to trace intermediate steps catches logical errors on tough puzzles and coding challenges.',
      },
      {
        id: 'B',
        text: 'They skip reading the user prompt and reply with pre-written jokes',
        isCorrect: false,
        feedback:
          'Not quite. Reasoning models carefully analyze the prompt across multiple internal verification steps.',
      },
      {
        id: 'C',
        text: 'They can only draw static black-and-white icons',
        isCorrect: false,
        feedback:
          'Not quite. Reasoning models specialize in step-by-step problem solving, math, science, and code.',
      },
    ],
  },
  {
    id: 'tool-q2',
    category: 'tools',
    isCurrentCourse: false,
    sourceLabel: 'Top AGI Tools',
    topic: 'Action Agents',
    question:
      'Why are Action Agents like Claude Computer Use and OpenAI Operator considered an early step toward AGI?',
    options: [
      {
        id: 'A',
        text: 'Because they can view a computer screen, move the mouse, click, and type to complete real workflows',
        isCorrect: true,
        feedback:
          'Spot on! Moving beyond text-only chat into direct computer interaction demonstrates agentic problem-solving.',
      },
      {
        id: 'B',
        text: 'Because they require users to manually write every mouse coordinate in binary',
        isCorrect: false,
        feedback:
          'Not quite. Action agents inspect the visual screen themselves and decide where to click and type.',
      },
      {
        id: 'C',
        text: 'Because they only work as offline screen savers',
        isCorrect: false,
        feedback:
          'Not quite. Action agents actively navigate browsers and apps to accomplish real tasks.',
      },
    ],
  },
  {
    id: 'tool-q3',
    category: 'tools',
    isCurrentCourse: false,
    sourceLabel: 'Top AGI Tools',
    topic: 'Autonomous Builders',
    question:
      'What capabilities do Autonomous Software Builders like Devin AI, Bolt.new, and Lovable combine?',
    options: [
      {
        id: 'A',
        text: 'Planning, coding, debugging, and shipping a working app or website directly from a prompt',
        isCorrect: true,
        feedback:
          'Yes! Turning a plain-English idea into a built, debugged, working prototype highlights end-to-end agency.',
      },
      {
        id: 'B',
        text: 'Only changing browser font sizes without editing code',
        isCorrect: false,
        feedback:
          'Not quite. Autonomous builders write full application architecture, fix errors, and launch live apps.',
      },
      {
        id: 'C',
        text: 'Printing static screenshots on paper',
        isCorrect: false,
        feedback:
          'Not quite. They generate running interactive software prototypes.',
      },
    ],
  },
  {
    id: 'tool-q4',
    category: 'tools',
    isCurrentCourse: false,
    sourceLabel: 'Top AGI Tools',
    topic: 'Audio Synthesis',
    question:
      'How does Google NotebookLM’s Audio Overview help audiences or learners absorb complex AGI research?',
    options: [
      {
        id: 'A',
        text: 'By turning uploaded PDFs or notes into a conversational audio discussion between two AI hosts',
        isCorrect: true,
        feedback:
          'Correct! Hearing two conversational hosts unpack technical notes makes abstract AGI concepts accessible.',
      },
      {
        id: 'B',
        text: 'By deleting long PDFs so nobody has to read them',
        isCorrect: false,
        feedback:
          'Not quite. It synthesizes your uploaded documents into an engaging two-host dialogue.',
      },
      {
        id: 'C',
        text: 'By translating audio back into unreadable machine binary',
        isCorrect: false,
        feedback:
          'Not quite. Audio Overview produces plain-language spoken explanations.',
      },
    ],
  },
  {
    id: 'tool-q5',
    category: 'tools',
    isCurrentCourse: false,
    sourceLabel: 'Top AGI Tools',
    topic: 'Multi-Agent Systems',
    question:
      'How do Multi-Agent Systems like AutoGPT and CrewAI accomplish complex goals?',
    options: [
      {
        id: 'A',
        text: 'Specialized AI agents (researcher, writer, reviewer) divide subtasks and pass outputs between roles like a team',
        isCorrect: true,
        feedback:
          'Exactly! Role specialization and handoffs let multi-agent teams tackle multi-step projects reliably.',
      },
      {
        id: 'B',
        text: 'A single uneditable formula runs silently with no intermediate outputs',
        isCorrect: false,
        feedback:
          'Not quite. Multi-agent workflows rely on collaboration and review across specialized roles.',
      },
      {
        id: 'C',
        text: 'They prevent different software tools from exchanging information',
        isCorrect: false,
        feedback:
          'Not quite. Multi-agent frameworks explicitly pass structured findings from one agent to the next.',
      },
    ],
  },
  {
    id: 'tool-q6',
    category: 'tools',
    isCurrentCourse: false,
    sourceLabel: 'Presentation Best Practices',
    topic: 'Demo-Driven Style',
    question:
      'What is the most effective way to explain AGI concepts during a live presentation to beginners?',
    options: [
      {
        id: 'A',
        text: 'Start with a compelling hook, keep jargon light with everyday analogies, and show live tool demos',
        isCorrect: true,
        feedback:
          'Spot on! Live demos and plain analogies make general intelligence intuitive and memorable.',
      },
      {
        id: 'B',
        text: 'Read dense mathematical equations off slides for an hour with no examples',
        isCorrect: false,
        feedback:
          'Not quite. Live demos and clear analogies engage beginners far better than slide-heavy jargon.',
      },
      {
        id: 'C',
        text: 'Avoid showing any real AI tools on screen',
        isCorrect: false,
        feedback:
          'Prioritizing live demos helps audiences immediately grasp what modern AI can and cannot do yet.',
      },
    ],
  },
];

const COURSE_CATEGORY_MAP: Record<string, Exclude<QuestionCategory, 'all' | 'your-course'>> = {
  foundations: 'foundations',
  'safety-ethics': 'safety',
  'technical-path': 'technical',
  'society-impact': 'society',
};

const LEVEL_CATEGORY_MAP: Record<number, Exclude<QuestionCategory, 'all' | 'your-course'>> = {
  1: 'foundations',
  2: 'foundations',
  3: 'technical',
  4: 'tools',
  5: 'safety',
};

const CATEGORY_TABS: { id: QuestionCategory; label: string }[] = [
  { id: 'all', label: 'All AGI Questions' },
  { id: 'your-course', label: 'Your Course Track' },
  { id: 'foundations', label: 'What Is AGI?' },
  { id: 'technical', label: 'World Models & Memory' },
  { id: 'tools', label: 'Top AGI Tools & Agents' },
  { id: 'safety', label: 'Safety & Alignment' },
  { id: 'society', label: 'Work & Society' },
];

interface AllAgiQuestionsBankProps {
  activeCourse: CourseOfStudy;
}

export function AllAgiQuestionsBank({ activeCourse }: AllAgiQuestionsBankProps) {
  const [selectedCategory, setSelectedCategory] = useState<QuestionCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [revealAllAnswers, setRevealAllAnswers] = useState(false);
  const [pickedAnswers, setPickedAnswers] = useState<Record<string, string>>({});

  const allQuestions = useMemo<BankQuestion[]>(() => {
    const courseQuestions: BankQuestion[] = COURSES_OF_STUDY.flatMap((course) =>
      course.quiz.map((q) => ({
        id: `course-${course.id}-${q.id}`,
        category: COURSE_CATEGORY_MAP[course.id] ?? 'foundations',
        isCurrentCourse: course.id === activeCourse.id,
        sourceLabel: course.shortLabel,
        topic: q.topic,
        question: q.question,
        options: q.options.map((o) => ({
          id: o.letter,
          text: o.text,
          isCorrect: o.isCorrect,
          feedback: o.feedback,
        })),
      }))
    );

    const levelQuestions: BankQuestion[] = AGI_GAME_LEVELS.flatMap((lvl) =>
      lvl.challenges.map((ch) => ({
        id: `game-${ch.id}`,
        category: LEVEL_CATEGORY_MAP[lvl.levelNumber] ?? 'foundations',
        isCurrentCourse: false,
        sourceLabel: `Level ${lvl.levelNumber} Mission`,
        topic: lvl.title.replace(/^Level \d+:\s*/, ''),
        question: ch.prompt.replace(/^(Mission \d+|Final Boss Check):\s*/, ''),
        options: ch.options.map((opt) => ({
          id: opt.id.toUpperCase(),
          text: opt.label,
          isCorrect: opt.isCorrect,
          feedback: opt.feedback,
        })),
      }))
    );

    return [...courseQuestions, ...TOOL_QUESTIONS, ...levelQuestions];
  }, [activeCourse.id]);

  const filteredQuestions = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return allQuestions.filter((item) => {
      if (selectedCategory === 'your-course' && !item.isCurrentCourse) {
        return false;
      }
      if (
        selectedCategory !== 'all' &&
        selectedCategory !== 'your-course' &&
        item.category !== selectedCategory
      ) {
        return false;
      }
      if (!query) return true;
      return (
        item.question.toLowerCase().includes(query) ||
        item.topic.toLowerCase().includes(query) ||
        item.sourceLabel.toLowerCase().includes(query) ||
        item.options.some((o) => o.text.toLowerCase().includes(query))
      );
    });
  }, [allQuestions, searchQuery, selectedCategory]);

  const answeredCorrectCount = allQuestions.filter((q) => {
    const chosenId = pickedAnswers[q.id];
    if (!chosenId) return false;
    return q.options.some((opt) => opt.id === chosenId && opt.isCorrect);
  }).length;

  return (
    <div id="agi-questions-bank" className="mt-10">
      <div className="blue-backlight-card rounded-xl border border-sky-400/30 bg-[#0d1424] p-6 sm:p-8">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-5">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-400">
              <BookOpenCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Complete Practice Question Bank</span>
            </p>
            <h3 className="mt-1.5 font-display text-xl font-semibold text-slate-50 sm:text-2xl">
              All AGI Learning Questions ({allQuestions.length})
            </h3>
            <p className="mt-1 text-sm text-slate-400">
              Practice every AGI question across foundations, world models, top AGI tools, safety,
              and society—or switch to Answer Study Mode to review explanations directly.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-lg border border-sky-400/30 bg-[#111827] px-3 py-2 font-mono text-xs text-sky-300 tabular-nums">
              Practiced Correct: {answeredCorrectCount}/{allQuestions.length}
            </span>
            <button
              type="button"
              onClick={() => setRevealAllAnswers((prev) => !prev)}
              className={`inline-flex min-h-[38px] items-center gap-2 rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                revealAllAnswers
                  ? 'border-sky-400 bg-sky-400 text-slate-950 hover:bg-sky-300'
                  : 'border-white/15 bg-[#111827] text-slate-200 hover:border-sky-400/50'
              }`}
            >
              {revealAllAnswers ? (
                <>
                  <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Hide Answer Key</span>
                </>
              ) : (
                <>
                  <Eye className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />
                  <span>Show All Answers</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Category Filters & Search */}
        <div className="mt-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter AGI questions">
            {CATEGORY_TABS.map((tab) => {
              const isActive = selectedCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setSelectedCategory(tab.id)}
                  className={`min-h-[36px] rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                    isActive
                      ? 'border-sky-400 bg-sky-400/15 text-sky-200'
                      : 'border-white/10 bg-[#111827] text-slate-300 hover:border-white/25 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-72">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search AGI questions..."
              aria-label="Search AGI questions"
              className="min-h-[38px] w-full rounded-lg border border-white/15 bg-[#0b1120] py-1.5 pr-3 pl-9 text-xs text-slate-100 placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
            />
          </div>
        </div>

        {/* Questions List */}
        {filteredQuestions.length === 0 ? (
          <div className="mt-6 rounded-xl border border-white/10 bg-[#111827] p-8 text-center">
            <HelpCircle className="mx-auto h-7 w-7 text-slate-500" aria-hidden="true" />
            <p className="mt-2 text-sm text-slate-300">
              No questions matched your filter or search term.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('all');
                setSearchQuery('');
              }}
              className="mt-3 rounded-lg border border-sky-400/40 bg-sky-400/10 px-4 py-1.5 text-xs font-medium text-sky-300 hover:bg-sky-400/20"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
            {filteredQuestions.map((item, idx) => {
              const pickedId = pickedAnswers[item.id];
              const pickedOption = item.options.find((o) => o.id === pickedId) ?? null;
              const correctOption = item.options.find((o) => o.isCorrect);

              return (
                <div
                  key={item.id}
                  className="flex flex-col justify-between rounded-xl border border-white/10 bg-[#111827] p-5"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                      <span className="font-mono font-semibold text-sky-400 tabular-nums">
                        Q{idx + 1} · {item.topic}
                      </span>
                      <span
                        className={`rounded border px-2 py-0.5 font-medium ${
                          item.isCurrentCourse
                            ? 'border-sky-400/50 bg-sky-400/15 text-sky-200'
                            : 'border-white/10 bg-[#0b1120] text-slate-400'
                        }`}
                      >
                        {item.isCurrentCourse ? `Your Track: ${item.sourceLabel}` : item.sourceLabel}
                      </span>
                    </div>

                    <h4 className="mt-2.5 font-display text-base font-semibold leading-snug text-slate-50">
                      {item.question}
                    </h4>

                    <div className="mt-4 space-y-2">
                      {item.options.map((opt) => {
                        const isPicked = pickedId === opt.id;
                        const showAsRight =
                          (isPicked && opt.isCorrect) || (revealAllAnswers && opt.isCorrect);
                        const showAsWrong = isPicked && !opt.isCorrect;

                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() =>
                              setPickedAnswers((prev) => ({ ...prev, [item.id]: opt.id }))
                            }
                            className={`flex w-full items-start gap-2.5 rounded-lg border px-3 py-2.5 text-left text-xs transition-colors ${
                              showAsRight
                                ? 'border-emerald-400/60 bg-emerald-500/10 text-slate-50'
                                : showAsWrong
                                  ? 'border-rose-400/60 bg-rose-500/10 text-slate-100'
                                  : 'border-white/10 bg-[#0b1120] text-slate-300 hover:border-sky-400/45 hover:text-white'
                            }`}
                          >
                            <span
                              className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded font-mono text-[11px] font-semibold ${
                                showAsRight
                                  ? 'bg-emerald-400 text-slate-950'
                                  : showAsWrong
                                    ? 'bg-rose-400 text-slate-950'
                                    : 'bg-white/10 text-slate-300'
                              }`}
                            >
                              {opt.id}
                            </span>
                            <span className="leading-relaxed">{opt.text}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {(pickedOption || (revealAllAnswers && correctOption)) && (
                    <div
                      className={`mt-3.5 flex items-start gap-2 rounded-lg border p-3 text-xs ${
                        pickedOption
                          ? pickedOption.isCorrect
                            ? 'border-emerald-400/35 bg-emerald-500/10 text-emerald-100'
                            : 'border-rose-400/35 bg-rose-500/10 text-rose-100'
                          : 'border-emerald-400/35 bg-emerald-500/10 text-emerald-100'
                      }`}
                    >
                      {pickedOption && !pickedOption.isCorrect ? (
                        <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-300" aria-hidden="true" />
                      ) : (
                        <CheckCircle2
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-300"
                          aria-hidden="true"
                        />
                      )}
                      <span>
                        {pickedOption ? pickedOption.feedback : correctOption?.feedback}
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
