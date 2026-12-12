import { ReactNode, useEffect, useState } from 'react';
import { BookOpen, ChevronLeft, ChevronRight } from 'lucide-react';
import { motion } from 'motion/react';
import { NavSectionId } from './Navbar';

interface BookSectionWrapperProps {
  sectionId: NavSectionId;
  chapterNumber: number;
  totalChapters: number;
  chapterTitle: string;
  flipPulse: number;
  prevTarget?: { id: NavSectionId; label: string; href: string };
  nextTarget?: { id: NavSectionId; label: string; href: string };
  onNavigateSection: (id: NavSectionId) => void;
  children: ReactNode;
}

export function BookSectionWrapper({
  chapterNumber,
  totalChapters,
  chapterTitle,
  flipPulse,
  prevTarget,
  nextTarget,
  onNavigateSection,
  children,
}: BookSectionWrapperProps) {
  const [isFlipping, setIsFlipping] = useState(false);

  useEffect(() => {
    if (flipPulse <= 0) return;
    setIsFlipping(true);
    const timer = window.setTimeout(() => {
      setIsFlipping(false);
    }, 760);
    return () => window.clearTimeout(timer);
  }, [flipPulse]);

  return (
    <div className="relative mx-auto max-w-[1236px] px-3 py-3 sm:px-5">
      {/* Stacked Right-Side Physical Book Page Layers */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-6 right-1 bottom-6 left-6 hidden rounded-r-2xl border border-sky-400/20 bg-[#0d1629] lg:block"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-5 right-2 bottom-5 left-5 hidden rounded-r-2xl border border-sky-400/25 bg-[#0f192e] lg:block"
      />

      {/* Main Illuminated Book Page Container */}
      <motion.div
        animate={
          isFlipping
            ? {
                rotateY: [-10, 0],
                x: [-26, 0],
                scale: [0.985, 1],
              }
            : {
                rotateY: 0,
                x: 0,
                scale: 1,
              }
        }
        transition={{ duration: 0.62, ease: [0.22, 1, 0.36, 1] }}
        style={{
          transformPerspective: 1800,
          transformOrigin: 'right center',
        }}
        className="blue-backlight-card relative overflow-hidden rounded-2xl border border-sky-400/30 bg-[#090d16]"
      >
        {/* Left Book Spine Crease & Luminous Blue Binding */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-20 w-7 bg-gradient-to-r from-sky-400/18 via-blue-950/35 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-20 w-[3px] bg-gradient-to-b from-sky-400/20 via-sky-400/75 to-sky-400/20"
        />

        {/* Right Page Edge Highlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-20 w-4 bg-gradient-to-l from-sky-300/10 to-transparent"
        />

        {/* 3D Turning Book Leaf Overlay (hinged at center spine, turning cleanly to the right side) */}
        {isFlipping && (
          <motion.div
            key={flipPulse}
            aria-hidden="true"
            initial={{
              rotateY: 0,
              opacity: 0.94,
            }}
            animate={{
              rotateY: 170,
              opacity: 0,
            }}
            transition={{
              duration: 0.78,
              ease: [0.22, 1, 0.36, 1],
            }}
            style={{
              transformPerspective: 1800,
              transformOrigin: 'right center',
            }}
            className="pointer-events-none absolute inset-y-0 left-0 z-30 w-1/2 rounded-l-xl border-l border-r-2 border-sky-300/75 bg-gradient-to-r from-[#0b1324]/90 via-[#172a4a]/92 to-sky-300/40 shadow-[16px_0_48px_rgba(56,189,248,0.5)]"
          >
            <div className="flex h-full flex-col justify-between p-6 text-right">
              <span className="font-mono text-xs text-sky-300/80">
                Page 0{chapterNumber} →
              </span>
              <span className="font-display text-sm font-semibold text-sky-200/80">
                {chapterTitle}
              </span>
            </div>
          </motion.div>
        )}

        {/* Top Book Chapter Bar with Turn-Page-Right Navigation */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-b border-sky-400/15 bg-[#0c1322]/90 px-6 py-2.5 text-xs">
          <div className="flex items-center gap-2 text-sky-300">
            <BookOpen className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />
            <span className="font-mono font-semibold tabular-nums">
              Book Chapter 0{chapterNumber} / 0{totalChapters}
            </span>
            <span aria-hidden="true" className="text-slate-600">
              ·
            </span>
            <span className="font-medium text-slate-200">{chapterTitle}</span>
          </div>

          <div className="flex items-center gap-2">
            {prevTarget && (
              <a
                href={prevTarget.href}
                onClick={() => onNavigateSection(prevTarget.id)}
                className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-[#111827] px-2.5 py-1 text-[11px] font-medium text-slate-300 transition-colors hover:border-sky-400/50 hover:text-white"
              >
                <ChevronLeft className="h-3 w-3" aria-hidden="true" />
                <span>{prevTarget.label}</span>
              </a>
            )}
            {nextTarget && (
              <a
                href={nextTarget.href}
                onClick={() => onNavigateSection(nextTarget.id)}
                className="inline-flex items-center gap-1 rounded-md border border-sky-400/35 bg-[#132238] px-2.5 py-1 text-[11px] font-semibold text-sky-200 transition-colors hover:border-sky-400 hover:bg-sky-400/20"
              >
                <span>Next: {nextTarget.label}</span>
                <ChevronRight className="h-3 w-3" aria-hidden="true" />
              </a>
            )}
          </div>
        </div>

        {/* Inner Chapter Content */}
        <div className="relative z-10">{children}</div>
      </motion.div>
    </div>
  );
}
