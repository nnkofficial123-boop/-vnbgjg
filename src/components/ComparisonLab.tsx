import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, RotateCcw } from 'lucide-react';
import { LAB_SCENARIOS } from '../data/agiCurriculum';
import { ComparisonLab3D } from './agi3d/ComparisonLab3D';

type SystemMode = 'narrow' | 'agi';

interface ComparisonLabProps {
  recommendedScenarioId: string;
  onTestLab?: () => void;
}

export function ComparisonLab({ recommendedScenarioId, onTestLab }: ComparisonLabProps) {
  const [mode, setMode] = useState<SystemMode>('narrow');
  const [scenarioId, setScenarioId] = useState<string>(recommendedScenarioId);
  const [novelty, setNovelty] = useState<number>(75);

  useEffect(() => {
    setScenarioId(recommendedScenarioId);
  }, [recommendedScenarioId]);

  const scenario = useMemo(
    () => LAB_SCENARIOS.find((item) => item.id === scenarioId) ?? LAB_SCENARIOS[0],
    [scenarioId]
  );

  // Compute dynamic capability score based on architecture, scenario, and task novelty
  const effectiveScore = useMemo(() => {
    if (mode === 'agi') {
      const penalty = Math.round((novelty / 100) * 8);
      return Math.max(80, scenario.agiScore - penalty);
    }
    if (scenario.id === 'chess-specialist') {
      const slightDrop = Math.round((novelty / 100) * 14);
      return Math.max(82, scenario.narrowScore - slightDrop);
    }
    const baseAtZero = 88;
    const drop = Math.round((novelty / 100) * (baseAtZero - scenario.narrowScore));
    return Math.max(12, baseAtZero - drop);
  }, [mode, novelty, scenario]);

  const isBlocked = mode === 'narrow' && effectiveScore < 60;

  const statusLabel = isBlocked
    ? 'BOUNDARY REACHED'
    : mode === 'agi'
      ? 'GENERAL TRANSFER ACTIVE'
      : 'SPECIALIST LANE OPTIMAL';

  const handleReset = () => {
    setMode('narrow');
    setScenarioId(recommendedScenarioId);
    setNovelty(75);
  };

  return (
    <section id="comparison-lab" className="border-t border-white/10 py-16 lg:py-20">
      <div className="mx-auto max-w-[1180px] px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-sky-400">Interactive 3D Lab · See the Difference</p>
            <h2 className="mt-2 font-display text-2xl font-semibold text-slate-50 sm:text-3xl [text-wrap:balance]">
              How Narrow AI and AGI Handle New Situations
            </h2>
            <p className="mt-2 text-base text-slate-400">
              Switch between architectures, pick a real-world task, and adjust how unfamiliar the situation is.
            </p>
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-white/10 bg-[#111827] px-3.5 py-2 text-xs font-medium text-slate-300 transition-colors hover:border-white/25 hover:text-white whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-400"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset Lab</span>
          </button>
        </div>

        {/* Two-Zone Educational Sandbox: Left 3D Stage (65%) + Right Control Deck (35%) */}
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Interactive Visual 3D Stage */}
          <div className="blue-backlight-card flex flex-col justify-between rounded-xl border border-sky-400/30 bg-[#111827] p-6 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
              <div>
                <p className="text-xs text-slate-400">Active Scenario · {scenario.domain}</p>
                <h3 className="mt-0.5 font-display text-lg font-semibold text-slate-50">
                  {scenario.title}
                </h3>
              </div>

              <div
                className={`inline-flex items-center gap-2 rounded-md border px-3 py-1.5 text-xs font-semibold ${
                  isBlocked
                    ? 'border-amber-400/40 bg-amber-500/10 text-amber-300'
                    : 'border-emerald-400/40 bg-emerald-500/10 text-emerald-300'
                }`}
              >
                {isBlocked ? (
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                ) : (
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                )}
                <span>{statusLabel}</span>
              </div>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-slate-300">{scenario.description}</p>

            {/* Live 3D Architecture Flow Stage */}
            <ComparisonLab3D
              mode={mode}
              novelty={novelty}
              isBlocked={isBlocked}
              effectiveScore={effectiveScore}
            />

            {/* Live Performance Bar & Explanation */}
            <div className="space-y-3 border-t border-white/10 pt-4">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-300">Adaptability in This Scenario</span>
                <span className="font-mono font-semibold tabular-nums text-slate-100">
                  {effectiveScore}%
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className={`h-full transition-all duration-200 ${
                    isBlocked ? 'bg-amber-400' : 'bg-emerald-400'
                  }`}
                  style={{ width: `${effectiveScore}%` }}
                />
              </div>
              <p className="text-sm leading-relaxed text-slate-300">
                {mode === 'narrow' ? scenario.narrowBehavior : scenario.agiBehavior}
              </p>
            </div>
          </div>

          {/* Control & Concept Deck */}
          <div className="blue-backlight-card flex flex-col justify-between gap-6 rounded-xl border border-sky-400/30 bg-[#111827] p-6 lg:col-span-5">
            <div className="space-y-6">
              {/* System Switch */}
              <div>
                <p className="mb-2.5 text-xs font-medium text-slate-300">1. Choose AI System</p>
                <div className="grid grid-cols-2 gap-1.5 rounded-lg bg-[#090d16] p-1 border border-white/10">
                  <button
                    type="button"
                    onClick={() => {
                      setMode('narrow');
                      onTestLab?.();
                    }}
                    className={`min-h-[40px] rounded-md px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-sky-400 ${
                      mode === 'narrow'
                        ? 'bg-[#1c263b] text-sky-300'
                        : 'text-slate-400 hover:text-slate-100'
                    }`}
                  >
                    Today&apos;s Narrow AI
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMode('agi');
                      onTestLab?.();
                    }}
                    className={`min-h-[40px] rounded-md px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-sky-400 ${
                      mode === 'agi'
                        ? 'bg-sky-400 text-slate-950'
                        : 'text-slate-400 hover:text-slate-100'
                    }`}
                  >
                    General AI (AGI)
                  </button>
                </div>
              </div>

              {/* Scenario Selector */}
              <div>
                <p className="mb-2.5 text-xs font-medium text-slate-300">2. Pick a Real-World Task</p>
                <div className="grid grid-cols-1 gap-2">
                  {LAB_SCENARIOS.map((item) => {
                    const active = item.id === scenario.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setScenarioId(item.id);
                          onTestLab?.();
                        }}
                        className={`flex min-h-[44px] items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-sky-400 ${
                          active
                            ? 'border-sky-400/60 bg-[#152238] text-slate-50'
                            : 'border-white/10 bg-[#0b1120] text-slate-300 hover:border-white/25 hover:text-white'
                        }`}
                      >
                        <span className="text-sm font-medium">{item.title}</span>
                        <span className="text-xs text-slate-400 shrink-0">{item.domain}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Labeled Task Novelty Slider */}
              <div>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <label htmlFor="novelty-slider" className="text-xs font-medium text-slate-300">
                    3. Task Novelty Level
                  </label>
                  <span className="font-mono text-xs font-semibold tabular-nums text-sky-300">
                    {novelty}% Unfamiliar
                  </span>
                </div>
                <input
                  id="novelty-slider"
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={novelty}
                  onChange={(e) => {
                    setNovelty(Number(e.target.value));
                    onTestLab?.();
                  }}
                  className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-800 accent-sky-400 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-400"
                />
                <div className="mt-1.5 flex justify-between text-[11px] text-slate-400 font-mono tabular-nums">
                  <span>0% Exact Training</span>
                  <span>50% Shifted</span>
                  <span>100% Brand New</span>
                </div>
              </div>
            </div>

            {/* Key Takeaway Callout */}
            <div className="rounded-lg border border-white/10 bg-[#0b1120] p-4">
              <p className="text-xs font-medium text-slate-400">Outcome Summary</p>
              <p className="mt-1 text-sm font-semibold text-slate-100">
                {mode === 'narrow' ? scenario.narrowOutcome : scenario.agiOutcome}
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                {scenario.id === 'chess-specialist'
                  ? 'Notice that on a single fixed-rule game like chess, Narrow AI can still outperform humans—yet it cannot use that skill to cook dinner or explain fractions.'
                  : 'Try sliding novelty down to 0% vs. up to 100% to see why Narrow AI struggles whenever real life departs from its training examples.'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
