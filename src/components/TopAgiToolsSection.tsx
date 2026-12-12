import { useState } from 'react';
import {
  Bot,
  Brain,
  Check,
  Code2,
  Copy,
  Headphones,
  Lightbulb,
  MousePointerClick,
  Play,
  Presentation,
  Sparkles,
  Users,
} from 'lucide-react';

interface AgiToolItem {
  id: string;
  name: string;
  category: string;
  whyShow: string;
  presentationIdea: string;
  demoBadge: string;
  demoSteps: string[];
  icon: 'brain' | 'cursor' | 'code' | 'audio' | 'agents';
}

const TOP_AGI_TOOLS: AgiToolItem[] = [
  {
    id: 'reasoning-models',
    name: 'OpenAI o1 / o3 & DeepSeek-R1',
    category: 'Reasoning Models',
    whyShow:
      'Standard AI answers right away, whereas reasoning models pause to "think" step-by-step (Chain-of-Thought reasoning) before answering.',
    presentationIdea:
      'Give the model a tough logic puzzle or coding challenge and show how it breaks down the steps live on screen.',
    demoBadge: 'Chain-of-Thought Preview',
    demoSteps: [
      '1. Reads puzzle constraints & identifies edge cases',
      '2. Tests two candidate solutions silently and spots a contradiction',
      '3. Revises plan step-by-step before outputting the verified answer',
    ],
    icon: 'brain',
  },
  {
    id: 'action-agents',
    name: 'Claude Computer Use / OpenAI Operator',
    category: 'Action Agents',
    whyShow:
      'Earlier tools mostly replied in text; action agents can view a computer screen, move the mouse, click, and type to complete tasks.',
    presentationIdea:
      'Tell the audience, "Watch what happens when an AI moves the mouse on its own to pull data from a website," and play a recording or run a live demo. This feels like an early step toward AGI.',
    demoBadge: 'Autonomous Screen Action',
    demoSteps: [
      '1. Inspects screen layout & locates target search bar',
      '2. Moves pointer autonomously, clicks, and types query',
      '3. Extracts requested table rows & confirms task complete',
    ],
    icon: 'cursor',
  },
  {
    id: 'software-builders',
    name: 'Devin AI / Bolt.new / Lovable',
    category: 'Autonomous Software Builders',
    whyShow:
      'Give a prompt or idea, and the tool handles planning, coding, debugging, and building a working app or website.',
    presentationIdea:
      'Ask the audience for a simple app idea, paste the prompt into Bolt.new, and generate a working prototype live.',
    demoBadge: 'Prompt-to-App Flow',
    demoSteps: [
      '1. Plans interface, layout, and interactive state from plain English',
      '2. Writes components, runs build checks, and fixes bugs automatically',
      '3. Launches live working prototype in seconds',
    ],
    icon: 'code',
  },
  {
    id: 'notebooklm-audio',
    name: 'NotebookLM (Google) — Audio Overview',
    category: 'Audio Synthesis',
    whyShow:
      'Upload a long PDF or research note, and it generates a conversational audio discussion between two AI hosts.',
    presentationIdea:
      'Upload notes on AGI and play a short clip of the AI hosts discussing the topic.',
    demoBadge: '2-Host Audio Script Preview',
    demoSteps: [
      'Host A: "So what really separates today’s narrow chatbots from true AGI?"',
      'Host B: "Transferring skills—taking a lesson from one domain and applying it fresh anywhere."',
      'Host A: "Like learning balance on a bike and already understanding how a scooter works."',
    ],
    icon: 'audio',
  },
  {
    id: 'multi-agent-systems',
    name: 'AutoGPT / CrewAI',
    category: 'Multi-Agent Systems',
    whyShow:
      'Multiple specialized AI agents (such as a researcher, writer, and reviewer) collaborate on subtasks toward a goal.',
    presentationIdea:
      'Explain how specialized agents can divide work and pass outputs between roles, similar to a team workflow.',
    demoBadge: 'Team Role Handoff',
    demoSteps: [
      'Researcher Agent → Gathers verified facts and key sources',
      'Writer Agent → Drafts clear plain-English explanation from findings',
      'Reviewer Agent → Checks accuracy, tone, and completeness before delivery',
    ],
    icon: 'agents',
  },
];

const PRESENTATION_TIPS = [
  {
    number: '01',
    title: 'Start with a hook',
    description:
      'Open with a question like, "You have probably used ChatGPT—but have you seen an AI move a cursor on its own to complete a task?"',
  },
  {
    number: '02',
    title: 'Keep jargon light',
    description:
      'Instead of heavy terms like neural network or algorithm, use plain analogies like a child learning from trial and experience.',
  },
  {
    number: '03',
    title: 'Prioritize live demos',
    description:
      'Show tools running on screen rather than reading text off slides.',
  },
];

function ToolIcon({ icon, className }: { icon: AgiToolItem['icon']; className?: string }) {
  switch (icon) {
    case 'brain':
      return <Brain className={className} aria-hidden="true" />;
    case 'cursor':
      return <MousePointerClick className={className} aria-hidden="true" />;
    case 'code':
      return <Code2 className={className} aria-hidden="true" />;
    case 'audio':
      return <Headphones className={className} aria-hidden="true" />;
    case 'agents':
      return <Users className={className} aria-hidden="true" />;
  }
}

export function TopAgiToolsSection() {
  const [selectedId, setSelectedId] = useState<string>(TOP_AGI_TOOLS[0].id);
  const [activeStepIndex, setActiveStepIndex] = useState<number>(2);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const selectedTool =
    TOP_AGI_TOOLS.find((tool) => tool.id === selectedId) ?? TOP_AGI_TOOLS[0];

  const handleSelectTool = (id: string) => {
    setSelectedId(id);
    setActiveStepIndex(0);
  };

  const handleRunDemoPreview = () => {
    setActiveStepIndex((prev) => (prev + 1) % selectedTool.demoSteps.length);
  };

  const handleCopyPrompt = async (tool: AgiToolItem) => {
    const text = `${tool.name} (${tool.category})\nWhy show: ${tool.whyShow}\nPresentation idea: ${tool.presentationIdea}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(tool.id);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Clipboard blocked in restricted contexts; fail gracefully
    }
  };

  return (
    <div id="top-agi-tools" className="border-t border-white/10 py-14 lg:py-16">
      <div className="mx-auto max-w-[1180px] px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-400">
              <Presentation className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Real-World Showcase · Demo Guide</span>
            </p>
            <h2 className="mt-2 font-display text-2xl font-semibold text-slate-50 sm:text-3xl [text-wrap:balance]">
              Top Tools to Show in an AGI Presentation
            </h2>
            <p className="mt-2 text-base text-slate-400">
              Explore five real AI tools that illustrate stepping stones toward general intelligence—plus
              live demo ideas you can show on screen.
            </p>
          </div>
        </div>

        {/* Interactive 5-Tool Selector + Spotlight Panel */}
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left: 5 Tool Selector Cards */}
          <div className="space-y-2.5 lg:col-span-5" role="tablist" aria-label="Top AGI tools">
            {TOP_AGI_TOOLS.map((tool, index) => {
              const isSelected = tool.id === selectedTool.id;
              return (
                <button
                  key={tool.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => handleSelectTool(tool.id)}
                  className={`blue-backlight-card flex w-full items-start gap-3.5 rounded-xl border p-4 text-left transition-all focus-visible:outline-2 focus-visible:outline-sky-400 ${
                    isSelected
                      ? 'border-sky-400/80 bg-[#14223a]'
                      : 'border-sky-400/20 bg-[#111827] hover:border-sky-400/50'
                  }`}
                >
                  <div
                    className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${
                      isSelected
                        ? 'border-sky-400/60 bg-sky-400/20 text-sky-300'
                        : 'border-white/10 bg-[#0b1120] text-slate-400'
                    }`}
                  >
                    <ToolIcon icon={tool.icon} className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] font-medium text-sky-400">
                        0{index + 1} · {tool.category}
                      </span>
                    </div>
                    <p className="mt-0.5 font-display text-sm font-semibold text-slate-50">
                      {tool.name}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right: Active Tool Detail & Interactive Stage Preview */}
          <div className="relative lg:col-span-7">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-3 -z-10 rounded-2xl opacity-75 blur-2xl"
              style={{
                background:
                  'radial-gradient(ellipse at center, rgba(56,189,248,0.45) 0%, rgba(37,99,235,0.22) 60%, rgba(9,13,22,0) 85%)',
              }}
            />
            <div className="blue-backlight-strong flex h-full flex-col justify-between rounded-xl border border-sky-400/35 bg-[#111827] p-6 sm:p-7">
              <div>
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/10 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-sky-400/40 bg-sky-400/15 text-sky-300">
                      <ToolIcon icon={selectedTool.icon} className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-xs font-medium text-sky-400">{selectedTool.category}</p>
                      <h3 className="font-display text-xl font-semibold text-slate-50">
                        {selectedTool.name}
                      </h3>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleCopyPrompt(selectedTool)}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-white/15 bg-[#0b1120] px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-sky-400/50 hover:text-white"
                  >
                    {copiedId === selectedTool.id ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-300" aria-hidden="true" />
                        <span className="text-emerald-200">Copied Notes</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />
                        <span>Copy Talking Points</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="mt-5 space-y-4">
                  <div className="rounded-lg border border-white/10 bg-[#0b1120] p-4">
                    <p className="text-xs font-semibold text-sky-300">Why show it</p>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-200">
                      {selectedTool.whyShow}
                    </p>
                  </div>

                  <div className="rounded-lg border border-sky-400/25 bg-[#0f192d] p-4">
                    <div className="flex items-center gap-2 text-xs font-semibold text-sky-300">
                      <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Presentation idea</span>
                    </div>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-200">
                      {selectedTool.presentationIdea}
                    </p>
                  </div>
                </div>
              </div>

              {/* Interactive Live Demo Flow Strip */}
              <div className="mt-5 rounded-xl border border-sky-400/25 bg-[#090f1d] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold text-sky-300">
                    <Bot className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{selectedTool.demoBadge}</span>
                  </span>
                  <button
                    type="button"
                    onClick={handleRunDemoPreview}
                    className="inline-flex items-center gap-1.5 rounded-md border border-sky-400/40 bg-sky-400/15 px-2.5 py-1 text-[11px] font-semibold text-sky-200 transition-colors hover:bg-sky-400/25"
                  >
                    <Play className="h-3 w-3" aria-hidden="true" />
                    <span>Step Demo</span>
                  </button>
                </div>
                <div className="space-y-2">
                  {selectedTool.demoSteps.map((step, idx) => {
                    const isHighlighted = idx <= activeStepIndex;
                    return (
                      <div
                        key={step}
                        className={`rounded-lg border px-3 py-2 text-xs transition-colors ${
                          idx === activeStepIndex
                            ? 'border-sky-400/70 bg-sky-400/15 text-slate-50'
                            : isHighlighted
                              ? 'border-white/10 bg-[#111827] text-slate-200'
                              : 'border-white/5 bg-[#0b1120]/60 text-slate-500'
                        }`}
                      >
                        {step}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 3 Quick Tips for an Energetic, Demo-Driven Style */}
        <div className="mt-8 rounded-xl border border-sky-400/25 bg-[#0d1424] p-6">
          <div className="flex items-center gap-2 border-b border-white/10 pb-3.5">
            <Sparkles className="h-4 w-4 text-sky-400" aria-hidden="true" />
            <h3 className="font-display text-base font-semibold text-slate-50">
              3 Quick Tips for an Energetic, Demo-Driven Style
            </h3>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
            {PRESENTATION_TIPS.map((tip) => (
              <div
                key={tip.number}
                className="blue-backlight-card rounded-lg border border-sky-400/20 bg-[#111827] p-4"
              >
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-semibold text-sky-400">
                    {tip.number}
                  </span>
                  <h4 className="font-display text-sm font-semibold text-slate-50">{tip.title}</h4>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-300">{tip.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
