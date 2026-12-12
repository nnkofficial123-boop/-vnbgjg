interface SiteLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showText?: boolean;
  subtitle?: string;
}

const SIZE_CLASSES = {
  sm: 'h-9 w-9 rounded-xl',
  md: 'h-11 w-11 rounded-xl',
  lg: 'h-16 w-16 rounded-2xl',
  xl: 'h-24 w-24 sm:h-28 sm:w-28 rounded-2xl',
} as const;

export function SiteLogo({ size = 'sm', showText = true, subtitle }: SiteLogoProps) {
  return (
    <span className={`inline-flex items-center select-none ${size === 'xl' ? 'gap-4 sm:gap-5' : 'gap-2.5'}`}>
      <span
        className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden border border-sky-400/70 bg-[#040c1f] ${
          size === 'xl'
            ? 'shadow-[0_0_40px_rgba(56,189,248,0.72)]'
            : 'shadow-[0_0_20px_rgba(56,189,248,0.52)]'
        } ${SIZE_CLASSES[size]}`}
      >
        <img
          src="/assets/aistudio/image_54083d3f.png"
          alt="AGI LEARNING PORTAL SITE logo"
          className="h-full w-full object-cover hue-rotate-[42deg] saturate-150 brightness-105"
        />
      </span>

      {showText && (
        <span className="flex flex-col leading-none">
          <span
            className={`font-display font-extrabold tracking-tight text-sky-300 ${
              size === 'xl'
                ? 'text-xl sm:text-3xl lg:text-4xl drop-shadow-[0_0_20px_rgba(56,189,248,0.55)]'
                : size === 'lg'
                  ? 'text-lg sm:text-2xl'
                  : size === 'md'
                    ? 'text-base sm:text-lg'
                    : 'text-xs sm:text-sm'
            }`}
          >
            AGI learning portal site
          </span>
          {subtitle && (
            <span
              className={`font-medium text-slate-300 ${
                size === 'xl' ? 'mt-1.5 text-xs sm:text-sm text-sky-200/85' : 'mt-0.5 text-[11px] text-slate-400'
              }`}
            >
              {subtitle}
            </span>
          )}
        </span>
      )}
    </span>
  );
}
