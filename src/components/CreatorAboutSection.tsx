import { Code2, ExternalLink, Film, GraduationCap, MapPin, Palette, School } from 'lucide-react';

export function CreatorAboutSection() {
  return (
    <section id="about-creator" className="border-b border-white/10 py-10 lg:py-12">
      <div className="mx-auto max-w-[1180px] px-6">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-sky-400">About This Site</p>
          <h2 className="mt-2 font-display text-2xl font-semibold text-slate-50 sm:text-3xl [text-wrap:balance]">
            About the Web Creator
          </h2>
          <p className="mt-2 text-base text-slate-400">
            Meet the creator behind this interactive AGI learning portal.
          </p>
        </div>

        <div className="relative mt-8">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-3 -z-10 rounded-2xl opacity-75 blur-2xl"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(56,189,248,0.48) 0%, rgba(37,99,235,0.24) 60%, rgba(9,13,22,0) 85%)',
            }}
          />

          <div className="blue-backlight-strong rounded-2xl border border-sky-400/35 bg-[#111827] p-6 sm:p-8">
            <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
              {/* Creator Portrait with Bright Blue Frame & Backlight */}
              <div className="lg:col-span-4">
                <div className="relative mx-auto max-w-[300px]">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -inset-2 -z-10 rounded-2xl opacity-80 blur-xl"
                    style={{
                      background:
                        'radial-gradient(circle, rgba(56,189,248,0.5) 0%, rgba(37,99,235,0.22) 60%, rgba(9,13,22,0) 85%)',
                    }}
                  />
                  <div className="aspect-[3/4] overflow-hidden rounded-xl border border-sky-400/40 bg-[#0b1120]">
                    <img
                      src="/assets/aistudio/watermarked_img_11257704786542486716_5571324e.png"
                      alt="Muhammed Nihal, Web Creator"
                      className="h-full w-full object-cover object-top"
                    />
                  </div>
                </div>
              </div>

              {/* Creator Details & Bio */}
              <div className="flex flex-col justify-between lg:col-span-8">
                <div>
                  <p className="font-mono text-xs font-semibold text-sky-400">
                    Web Creator · Graphic Designer · Video Editor
                  </p>
                  <h3 className="mt-1.5 font-display text-2xl font-bold text-slate-50 sm:text-3xl">
                    Muhammed Nihal
                  </h3>

                  <p className="mt-4 max-w-[64ch] text-base leading-relaxed text-slate-200 sm:text-lg">
                    I am a student at the Islamic Da&apos;wa Academy in Akode. My name is Muhammed
                    Nihal. I am a web creator, graphic designer, and video editor. I am currently in
                    the 9th grade, and I am from Kerala, India.
                  </p>
                </div>

                {/* Creative Disciplines */}
                <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div className="flex items-center gap-3 rounded-lg border border-white/10 bg-[#0b1120] p-3.5">
                    <Code2 className="h-4 w-4 shrink-0 text-sky-400" aria-hidden="true" />
                    <span className="text-xs font-semibold text-slate-100">Web Creator</span>
                  </div>
                  <a
                    href="https://in.pinterest.com/nnkofficial123/"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Open Muhammed Nihal Graphic Design profile on Pinterest"
                    className="group flex items-center justify-between gap-3 rounded-lg border border-sky-400/35 bg-[#0b1120] p-3.5 transition-colors hover:border-sky-400 hover:bg-[#13223b] focus-visible:outline-2 focus-visible:outline-sky-400"
                  >
                    <span className="flex items-center gap-3">
                      <Palette className="h-4 w-4 shrink-0 text-sky-400" aria-hidden="true" />
                      <span className="text-xs font-semibold text-slate-100 group-hover:text-sky-200">
                        Graphic Designer
                      </span>
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-sky-300">
                      <span>Pinterest</span>
                      <ExternalLink className="h-3 w-3 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                    </span>
                  </a>
                  <div className="flex items-center gap-3 rounded-lg border border-white/10 bg-[#0b1120] p-3.5">
                    <Film className="h-4 w-4 shrink-0 text-sky-400" aria-hidden="true" />
                    <span className="text-xs font-semibold text-slate-100">Video Editor</span>
                  </div>
                </div>

                {/* Academic & Location Metadata */}
                <div className="mt-6 grid grid-cols-1 gap-4 border-t border-white/10 pt-5 sm:grid-cols-3">
                  <div className="flex items-start gap-2.5">
                    <School className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" aria-hidden="true" />
                    <div>
                      <p className="text-[11px] font-medium text-slate-400">Academy</p>
                      <p className="mt-0.5 text-xs font-semibold text-slate-100">
                        Islamic Da&apos;wa Academy, Akode
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <GraduationCap
                      className="mt-0.5 h-4 w-4 shrink-0 text-sky-400"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="text-[11px] font-medium text-slate-400">Class</p>
                      <p className="mt-0.5 text-xs font-semibold text-slate-100">9th Grade</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" aria-hidden="true" />
                    <div>
                      <p className="text-[11px] font-medium text-slate-400">From</p>
                      <p className="mt-0.5 text-xs font-semibold text-slate-100">Kerala, India</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
