import type { ReactNode } from 'react';

interface PageHeroProps {
  eyebrow?: ReactNode;
  title: ReactNode;
  subtitle?: ReactNode;
  breadcrumbs?: ReactNode;
  children?: ReactNode;
  backgroundImage?: string | null;
  backgroundAlt?: string;
}

export function PageHero({
  eyebrow,
  title,
  subtitle,
  breadcrumbs,
  children,
  backgroundImage,
  backgroundAlt = '',
}: PageHeroProps) {
  return (
    <section className="relative flex min-h-[220px] w-full items-end overflow-hidden rounded-b-3xl bg-gradient-to-br from-[#09090B] via-[#0B1F3A] to-[#0D9488] shadow-sm sm:min-h-[260px] sm:rounded-b-[2rem]">
      {backgroundImage && (
        <img
          src={backgroundImage}
          alt={backgroundAlt}
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
      )}
      <div
        className={`pointer-events-none absolute inset-0 ${
          backgroundImage
            ? 'bg-gradient-to-t from-[#09090B]/95 via-[#0B1F3A]/80 to-[#0D9488]/65'
            : 'opacity-20'
        }`}
        style={
          !backgroundImage
            ? {
                backgroundImage:
                  'radial-gradient(circle at 80% 20%, rgba(255,255,255,0.28) 0%, transparent 45%), linear-gradient(to right, rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.08) 1px, transparent 1px)',
                backgroundSize: '100% 100%, 40px 40px, 40px 40px',
              }
            : undefined
        }
      />

      <div className="relative z-10 mx-auto w-11/12 max-w-[1440px] space-y-5 pb-8 pt-20 sm:pb-10 sm:pt-24">
        {breadcrumbs}
        <div>
          {eyebrow && (
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-teal-300">
              {eyebrow}
            </div>
          )}
          <h1 className="mt-1.5 font-display text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
            {title}
          </h1>
          {subtitle && (
            <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-white/85 sm:text-base">
              {subtitle}
            </p>
          )}
        </div>
        {children}
      </div>
    </section>
  );
}
