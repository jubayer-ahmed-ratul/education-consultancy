import { useEffect, useMemo, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  ArrowRight,
  Award,
  Building2,
  Calendar,
  CheckCircle2,
  ExternalLink,
  Globe2,
  GraduationCap,
  Search,
  X,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { PageHero } from '../../components/PageHero';
import { Button } from '../../components/ui/button';
import { usePublicBundle, type PublicBundleData } from '../../hooks/usePublicBundle';
import { queryKeys } from '../../lib/query-keys';

type StoryItem = PublicBundleData['successStories'][number];

const FALLBACK_IMAGES = [
  '/story-1.jpg',
  '/story-2.jpg',
  '/story-3.jpg',
  '/story-4.jpg',
  '/about-primary.jpg',
  '/about-campus.jpg',
];

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('');
}

function StoryPortrait({
  story,
  fallbackSrc,
  className,
}: {
  story: StoryItem;
  fallbackSrc: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  const src = story.studentImage || fallbackSrc;

  useEffect(() => {
    setFailed(false);
  }, [story.id, src]);

  if (failed || !src) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#09090B] via-[#0B1F3A] to-[#0D9488]">
        <span className="flex h-20 w-20 items-center justify-center rounded-full bg-white/15 font-display text-2xl font-extrabold text-white ring-2 ring-white/25">
          {getInitials(story.name) || 'SS'}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={story.name}
      loading="lazy"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

export default function SuccessStoriesPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: bundle, isLoading } = usePublicBundle();
  const settings = bundle?.successStoriesPageSetting;
  const stories = bundle?.successStories ?? [];

  const [selectedCountry, setSelectedCountry] = useState<string>('');
  const [search, setSearch] = useState<string>('');
  const [activeStory, setActiveStory] = useState<{
    story: StoryItem;
    fallbackSrc: string;
  } | null>(null);

  const uniqueCountries = useMemo(() => {
    const seen = new Set<string>();
    for (const s of stories) {
      if (s.country) seen.add(s.country);
    }
    return Array.from(seen);
  }, [stories]);

  const filteredStories = useMemo(() => {
    const q = search.trim().toLowerCase();
    return stories.filter((s) => {
      if (selectedCountry && s.country !== selectedCountry) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.country.toLowerCase().includes(q) ||
        s.university.toLowerCase().includes(q) ||
        s.program.toLowerCase().includes(q)
      );
    });
  }, [stories, selectedCountry, search]);

  useEffect(() => {
    if (!activeStory) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveStory(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activeStory]);

  return (
    <div className="bg-[#F8FAFC] pb-16">
      <Helmet>
        <title>{settings?.seoTitle || settings?.heroHeading || 'Success Stories'} — StudySphere</title>
        {settings?.seoDescription && <meta name="description" content={settings.seoDescription} />}
      </Helmet>

      <PageHero
        eyebrow={
          <>
            <Award className="h-3.5 w-3.5" /> Verified Visa Approvals
          </>
        }
        title={settings?.heroHeading || 'Student Success Stories'}
        subtitle={
          settings?.heroSubtitle ||
          'Real admission offers, merit scholarships, and approved student visas across top global universities.'
        }
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelectedCountry('')}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                !selectedCountry
                  ? 'bg-teal-600 text-white shadow-xs'
                  : 'bg-white/10 text-white/85 ring-1 ring-white/20 hover:bg-white/20 hover:text-white'
              }`}
            >
              All Countries
            </button>
            {uniqueCountries.map((country) => (
              <button
                key={country}
                type="button"
                onClick={() => setSelectedCountry(country)}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  selectedCountry === country
                    ? 'bg-teal-600 text-white shadow-xs'
                    : 'bg-white/10 text-white/85 ring-1 ring-white/20 hover:bg-white/20 hover:text-white'
                }`}
              >
                {country}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-80">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search student, university, or program..."
              className="h-10 w-full rounded-xl bg-white pl-10 pr-4 text-sm text-zinc-950 placeholder:text-zinc-500 shadow-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>
        </div>
      </PageHero>

      <div className="mx-auto w-11/12 max-w-[1440px] space-y-12 py-12">
        {isLoading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="aspect-[3/4] animate-pulse rounded-2xl bg-zinc-200/70" />
            ))}
          </div>
        ) : !filteredStories.length ? (
          <div className="rounded-2xl bg-white p-12 text-center text-sm text-zinc-600 ring-1 ring-zinc-950/10">
            No success stories matched your filter.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredStories.map((s, idx) => {
              const fallbackSrc = FALLBACK_IMAGES[idx % FALLBACK_IMAGES.length] ?? '/story-1.jpg';
              return (
                <article
                  key={s.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => setActiveStory({ story: s, fallbackSrc })}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setActiveStory({ story: s, fallbackSrc });
                    }
                  }}
                  className="group relative aspect-[3/4] cursor-pointer overflow-hidden rounded-2xl bg-zinc-900 ring-1 ring-zinc-950/10 transition-all duration-300 hover:shadow-xl hover:ring-teal-600/50 focus:outline-none focus:ring-2 focus:ring-teal-600"
                >
                  <StoryPortrait
                    story={s}
                    fallbackSrc={fallbackSrc}
                    className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                  />

                  <span className="absolute top-3.5 right-3.5 z-10 inline-flex items-center gap-1 rounded-full border border-white/15 bg-zinc-900/75 px-2.5 py-0.5 text-[11px] font-medium text-white backdrop-blur-xs">
                    <CheckCircle2 className="h-3 w-3 text-teal-400" />
                    Verified
                  </span>

                  <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/50 to-transparent" />

                  <div className="absolute inset-x-0 bottom-0 z-10 space-y-2 p-5">
                    <span className="inline-block rounded-full bg-teal-600 px-2.5 py-0.5 text-xs font-semibold text-white">
                      {s.country} • {s.achievement || 'Visa Approved'}
                    </span>

                    <h2 className="font-display text-lg font-bold leading-snug text-white sm:text-xl">
                      {s.name}
                    </h2>

                    <p className="line-clamp-1 text-xs text-white/85">
                      {s.program} — {s.university}
                    </p>

                    <div className="pt-1 text-xs font-semibold text-teal-300 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                      Read Full Story →
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {settings && (
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-zinc-950 p-8 text-white">
            <div className="font-display text-lg font-bold">{settings.ctaHeading}</div>
            <Link to={settings.ctaButtonLink || '/apply'}>
              <Button className="bg-teal-600 text-white hover:bg-teal-500">
                {settings.ctaButtonText || 'Book Free Consultation'} <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>
        )}
      </div>

      {/* Interactive Story Detail Modal */}
      {activeStory && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="story-modal-title"
          onClick={() => setActiveStory(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/75 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative grid max-h-[90vh] w-full max-w-4xl grid-cols-1 overflow-y-auto rounded-3xl bg-white shadow-2xl ring-1 ring-zinc-950/10 md:grid-cols-12 md:overflow-hidden"
          >
            <button
              type="button"
              aria-label="Close modal"
              onClick={() => setActiveStory(null)}
              className="absolute top-4 right-4 z-20 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white/90 text-zinc-950 shadow-sm ring-1 ring-zinc-950/10 transition-colors hover:bg-zinc-100"
            >
              <X className="h-4 w-4" />
            </button>

            {/* Left / Top Portrait */}
            <div className="relative aspect-[4/3] bg-zinc-900 md:col-span-5 md:aspect-auto md:min-h-[460px]">
              <StoryPortrait
                story={activeStory.story}
                fallbackSrc={activeStory.fallbackSrc}
                className="h-full w-full object-cover object-top"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent md:hidden" />
              <span className="absolute bottom-4 left-4 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-zinc-950/80 px-3 py-1 text-xs font-semibold text-white backdrop-blur-xs">
                <CheckCircle2 className="h-3.5 w-3.5 text-teal-400" />
                Verified Visa Approved
              </span>
            </div>

            {/* Right / Story Details */}
            <div className="flex flex-col justify-between space-y-6 p-6 sm:p-8 md:col-span-7 md:overflow-y-auto">
              <div className="space-y-5">
                <div className="pr-8">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-700 ring-1 ring-teal-200">
                    {activeStory.story.countryFlag} {activeStory.story.country}
                  </span>
                  <h2
                    id="story-modal-title"
                    className="mt-3 font-display text-2xl font-extrabold tracking-tight text-zinc-950"
                  >
                    {activeStory.story.name}
                  </h2>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="rounded-xl bg-[#F8FAFC] p-3 ring-1 ring-zinc-950/5">
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                      <Globe2 className="h-3.5 w-3.5 text-teal-600" /> Destination
                    </div>
                    <div className="mt-1 text-sm font-bold text-zinc-950">
                      {activeStory.story.country}
                    </div>
                  </div>

                  <div className="rounded-xl bg-[#F8FAFC] p-3 ring-1 ring-zinc-950/5">
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                      <Building2 className="h-3.5 w-3.5 text-teal-600" /> University
                    </div>
                    <div className="mt-1 text-sm font-bold text-zinc-950">
                      {activeStory.story.university}
                    </div>
                  </div>

                  <div className="rounded-xl bg-[#F8FAFC] p-3 ring-1 ring-zinc-950/5">
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                      <GraduationCap className="h-3.5 w-3.5 text-teal-600" /> Program
                    </div>
                    <div className="mt-1 text-sm font-bold text-zinc-950">
                      {activeStory.story.program}
                    </div>
                  </div>

                  {(activeStory.story.admissionYear || activeStory.story.achievement) && (
                    <div className="rounded-xl bg-[#F8FAFC] p-3 ring-1 ring-zinc-950/5">
                      <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                        <Calendar className="h-3.5 w-3.5 text-teal-600" /> Intake &amp; Outcome
                      </div>
                      <div className="mt-1 text-sm font-bold text-zinc-950">
                        {[activeStory.story.admissionYear, activeStory.story.achievement]
                          .filter(Boolean)
                          .join(' • ')}
                      </div>
                    </div>
                  )}
                </div>

                <div className="space-y-2 border-t border-zinc-100 pt-4">
                  <div className="text-xs font-bold uppercase tracking-wider text-teal-700">
                    Student Experience
                  </div>
                  <p className="text-sm leading-relaxed text-zinc-700">
                    “{activeStory.story.testimonial}”
                  </p>
                  {activeStory.story.youtubeUrl && (
                    <a
                      href={activeStory.story.youtubeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 pt-1 text-xs font-semibold text-teal-700 hover:underline"
                    >
                      Watch Video Testimonial <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </div>

              <div className="border-t border-zinc-100 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    const targetCountry = activeStory.story.country;
                    const cachedCountries = queryClient.getQueryData<{
                      data?: Array<{ id: string; name: string; slug: string }>;
                    }>(queryKeys.countries.publicList({ page: 1, limit: 100 }));
                    const matched = cachedCountries?.data?.find(
                      (c) => c.name.toLowerCase() === targetCountry.toLowerCase(),
                    );
                    setActiveStory(null);
                    navigate(
                      `/apply?country=${encodeURIComponent(matched?.id ?? targetCountry)}`,
                    );
                  }}
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-teal-600 px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-teal-700"
                >
                  <span>Start Your {activeStory.story.country} Application</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
