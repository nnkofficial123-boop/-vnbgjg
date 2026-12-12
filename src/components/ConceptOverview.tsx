import { useState } from 'react';
import { Concept3DTrio, TierId } from './agi3d/Concept3DTrio';

export function ConceptOverview() {
  const [selectedTier, setSelectedTier] = useState<TierId>('agi');

  const tiers: {
    id: TierId;
    name: string;
    scope: string;
    howItWorks: string;
    limitation: string;
    example: string;
  }[] = [
    {
      id: 'traditional',
      name: 'Traditional Software',
      scope: 'Fixed Rules',
      howItWorks: 'Follows exact step-by-step instructions written by a human programmer.',
      limitation: 'Cannot handle anything outside pre-written rules.',
      example: 'Spreadsheet formulas, traffic light timers',
    },
    {
      id: 'narrow',
      name: "Today's Narrow AI",
      scope: 'Single Domain',
      howItWorks: 'Learns statistical patterns from large datasets to master one specific task.',
      limitation: 'Skill does not carry over into unrelated situations.',
      example: 'Chess engines, voice transcription, spam filters',
    },
    {
      id: 'agi',
      name: 'Artificial General Intelligence',
      scope: 'Any Cognitive Domain',
      howItWorks: 'Understands cause and effect, transfers lessons across fields, and adapts on the fly.',
      limitation: 'Still an active research goal—not yet realized.',
      example: 'A system able to learn cooking, coding, and science together',
    },
  ];

  return (
    <section id="what-is-agi" className="py-16 lg:py-20">
      <div className="mx-auto max-w-[1180px] px-6">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-sky-400">Foundation · Plain-English Definition</p>
          <h2 className="mt-2 font-display text-2xl font-semibold text-slate-50 sm:text-3xl [text-wrap:balance]">
            What Is AGI?
          </h2>
          <p className="mt-2 text-base text-slate-400">
            The simplest way to explain Artificial General Intelligence to anyone.
          </p>
        </div>

        {/* Core Definition Panel with bright blue backlight */}
        <div className="relative mt-8">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-3 -z-10 rounded-2xl opacity-75 blur-2xl"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(56,189,248,0.45) 0%, rgba(37,99,235,0.22) 60%, rgba(9,13,22,0) 85%)',
            }}
          />
          <div className="blue-backlight-card rounded-xl border border-sky-400/30 bg-[#111827] p-6 sm:p-8">
            <p className="max-w-[74ch] text-base leading-relaxed text-slate-100 sm:text-lg">
              <strong className="font-semibold text-sky-300">Artificial General Intelligence (AGI)</strong> is
              a type of AI designed to think, learn, and solve problems across <em>any</em> field—just like
              a human being. While today&apos;s AI is built for specific tasks (like translating text or playing
              chess), AGI can take what it learns in one area and apply it to completely new situations
              without needing to be reprogrammed.
            </p>
          </div>
        </div>

        {/* Interactive 3D Intelligence Evolution Models */}
        <Concept3DTrio selectedTier={selectedTier} onSelectTier={setSelectedTier} />

        {/* 3-Column Mental Model Comparison */}
        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
          {tiers.map((tier) => {
            const isSelected = selectedTier === tier.id;
            return (
              <button
                key={tier.id}
                type="button"
                onClick={() => setSelectedTier(tier.id)}
                className={`blue-backlight-card relative flex flex-col justify-between rounded-xl border p-6 text-left transition-all focus-visible:outline-2 focus-visible:outline-sky-400 ${
                  isSelected
                    ? 'border-sky-400/70 bg-[#131e33]'
                    : 'border-sky-400/25 bg-[#111827] hover:border-sky-400/50'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="font-display text-lg font-semibold text-slate-50">{tier.name}</h3>
                  </div>
                  <p
                    className={`mt-1 text-xs font-medium ${
                      isSelected ? 'text-sky-300' : 'text-slate-400'
                    }`}
                  >
                    Scope: {tier.scope}
                  </p>

                  <p className="mt-4 text-sm leading-relaxed text-slate-300">{tier.howItWorks}</p>
                </div>

                <div className="mt-6 w-full space-y-2.5 border-t border-white/10 pt-4 text-xs">
                  <div>
                    <span className="font-medium text-slate-400">Boundary: </span>
                    <span className="text-slate-200">{tier.limitation}</span>
                  </div>
                  <div>
                    <span className="font-medium text-slate-400">Example: </span>
                    <span className="text-slate-200">{tier.example}</span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
