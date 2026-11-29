import { useQuery } from '@tanstack/react-query';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Compass,
  Linkedin,
  Mail,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { PageHero } from '../../components/PageHero';
import { Button } from '../../components/ui/button';
import { apiRequest } from '../../lib/api-client';

interface TeamMember {
  name: string;
  designation: string;
  photoUrl?: string | null;
  bio?: string | null;
  linkedinUrl?: string | null;
  email?: string | null;
}

interface CoreValue {
  title: string;
  description: string;
  icon?: string;
}

interface ImpactStat {
  value: string;
  label: string;
}

interface AboutPageData {
  whoWeAreTitle: string;
  whoWeAreBody: string;
  establishmentYear: string;
  establishmentStory: string;
  companyOverview: string;
  overviewImageUrl?: string | null;
  impactStats?: ImpactStat[];
  chairmanName: string;
  chairmanTitle: string;
  chairmanPortraitUrl?: string | null;
  chairmanMessage: string;
  chairmanSignature?: string | null;
  teamMembers?: TeamMember[];
  whyChooseUs?: CoreValue[];
  ctaHeading: string;
  ctaButtonText: string;
  ctaButtonLink: string;
  seoTitle?: string | null;
  seoDescription?: string | null;
}

const DEFAULT_STATS: ImpactStat[] = [
  { value: '4,500+', label: 'Students Counseled' },
  { value: '120+', label: 'Partner Universities' },
  { value: '98.4%', label: 'Visa Success Rate' },
  { value: '12+', label: 'Study Destinations' },
];

const DEFAULT_VALUES: CoreValue[] = [
  {
    title: '100% Transparent Advisory',
    description:
      'Clear tuition breakdowns, honest eligibility feedback, and zero hidden charges from day one.',
  },
  {
    title: 'Profile-First Matching',
    description:
      'Every university shortlist is tailored to your CGPA, IELTS/PTE score, budget, and career goals.',
  },
  {
    title: 'Dedicated Visa Compliance',
    description:
      'Thorough financial document auditing, SOP/GS review, and mock embassy interviews.',
  },
  {
    title: 'End-to-End Student Support',
    description:
      'From offer letter and scholarship applications to accommodation and pre-departure briefings.',
  },
];

const VALUE_ICONS = [ShieldCheck, Compass, Award, Sparkles];

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('');
}

export default function AboutPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['public-about-page'],
    queryFn: () => apiRequest<AboutPageData | null>('/content/about-page'),
  });

  if (isLoading) {
    return (
      <div className="mx-auto w-11/12 max-w-[1440px] space-y-6 pt-12 pb-16">
        <div className="h-44 animate-pulse rounded-3xl bg-zinc-200/70" />
        <div className="h-72 animate-pulse rounded-2xl bg-zinc-200/70" />
      </div>
    );
  }

  const about = data?.data;
  const stats = about?.impactStats?.length ? about.impactStats : DEFAULT_STATS;
  const team = about?.teamMembers ?? [];
  const values = about?.whyChooseUs?.length ? about.whyChooseUs : DEFAULT_VALUES;
  const overviewImage = about?.overviewImageUrl || '/about-counseling.jpg';
  const founderPortrait = about?.chairmanPortraitUrl || '/story-1.jpg';

  return (
    <div className="bg-[#F8FAFC] pb-16">
      <Helmet>
        <title>{about?.seoTitle || 'About Us'} — StudySphere</title>
        {about?.seoDescription && <meta name="description" content={about.seoDescription} />}
      </Helmet>

      <PageHero
        eyebrow={
          <>
            <Compass className="h-3.5 w-3.5" /> Our Consultancy
          </>
        }
        title={about?.whoWeAreTitle || 'About StudySphere'}
        subtitle={
          about?.whoWeAreBody ||
          'Empowering Bangladeshi students with transparent admissions guidance, scholarship strategy, and high-integrity visa counseling.'
        }
      />

      <div className="mx-auto w-11/12 max-w-[1440px] space-y-16 py-12">
        {/* 1. Company Overview Section (Left Text, Right Image) */}
        <section className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-7">
            <span className="inline-block text-xs font-bold uppercase tracking-wider text-teal-600">
              WHO WE ARE
            </span>
            <h2 className="font-display text-3xl font-extrabold tracking-tight text-zinc-950 sm:text-4xl">
              Company Overview
            </h2>
            <p className="whitespace-pre-wrap text-base leading-relaxed text-zinc-700">
              {about?.companyOverview ||
                about?.establishmentStory ||
                'StudySphere is a premier international education consultancy committed to connecting ambitious students with accredited global universities across the UK, Canada, Australia, USA, and Europe.'}
            </p>

            <div className="grid grid-cols-2 gap-4 pt-2 sm:grid-cols-4">
              {stats.map((st) => (
                <div
                  key={st.label}
                  className="rounded-2xl bg-white p-4 ring-1 ring-zinc-950/10"
                >
                  <div className="font-display text-2xl font-extrabold text-teal-600">
                    {st.value}
                  </div>
                  <div className="mt-0.5 text-xs font-medium text-zinc-600">{st.label}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="aspect-[4/3] overflow-hidden rounded-2xl bg-zinc-200 shadow-md ring-1 ring-zinc-950/10">
              <img
                src={overviewImage}
                alt="StudySphere admissions counseling"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </section>

        {/* 2. Message from Founder Section (Left Image, Right Message) */}
        {(about?.chairmanMessage || about?.chairmanName) && (
          <section className="grid grid-cols-1 items-center gap-10 rounded-3xl bg-zinc-50 p-6 ring-1 ring-zinc-950/5 sm:p-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="aspect-[4/5] overflow-hidden rounded-2xl bg-zinc-200 shadow-md ring-1 ring-zinc-950/10">
                <img
                  src={founderPortrait}
                  alt={about.chairmanName || 'Founder'}
                  className="h-full w-full object-cover object-top"
                />
              </div>
            </div>

            <div className="space-y-5 lg:col-span-7">
              <span className="inline-block text-xs font-bold uppercase tracking-wider text-teal-600">
                MESSAGE FROM THE FOUNDER
              </span>
              <h2 className="font-display text-2xl font-extrabold tracking-tight text-zinc-950 sm:text-3xl">
                Guided by Integrity, Built for Student Success
              </h2>
              <blockquote className="whitespace-pre-wrap text-base leading-relaxed text-zinc-800">
                “{about.chairmanMessage}”
              </blockquote>
              <div className="border-t border-zinc-200 pt-4">
                <div className="font-display text-lg font-bold text-zinc-950">
                  {about.chairmanName}
                </div>
                <div className="text-sm font-medium text-teal-700">
                  {about.chairmanTitle || 'Founder & Managing Director'}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* 3. Management Team Section */}
        {team.length > 0 && (
          <section className="space-y-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-teal-600">
                  <Users className="h-3.5 w-3.5" /> Leadership &amp; Counselors
                </span>
                <h2 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-zinc-950">
                  Our Management Team
                </h2>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {team.map((member) => (
                <article
                  key={`${member.name}-${member.designation}`}
                  className="flex flex-col overflow-hidden rounded-2xl bg-white ring-1 ring-zinc-950/10 transition-all hover:shadow-md hover:ring-teal-600/40"
                >
                  <div className="aspect-[4/4] w-full overflow-hidden bg-zinc-100">
                    {member.photoUrl ? (
                      <img
                        src={member.photoUrl}
                        alt={member.name}
                        loading="lazy"
                        className="h-full w-full object-cover object-top"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#09090B] via-[#0B1F3A] to-[#0D9488] font-display text-2xl font-extrabold text-white">
                        {getInitials(member.name)}
                      </div>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col justify-between space-y-3 p-5">
                    <div>
                      <h3 className="font-display text-lg font-bold text-zinc-950">
                        {member.name}
                      </h3>
                      <div className="text-xs font-semibold text-teal-700">
                        {member.designation}
                      </div>
                      {member.bio && (
                        <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-zinc-600">
                          {member.bio}
                        </p>
                      )}
                    </div>
                    {(member.linkedinUrl || member.email) && (
                      <div className="flex items-center gap-3 border-t border-zinc-100 pt-3">
                        {member.linkedinUrl && (
                          <a
                            href={member.linkedinUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`${member.name} LinkedIn`}
                            className="text-zinc-500 transition-colors hover:text-teal-600"
                          >
                            <Linkedin className="h-4 w-4" />
                          </a>
                        )}
                        {member.email && (
                          <a
                            href={`mailto:${member.email}`}
                            aria-label={`Email ${member.name}`}
                            className="text-zinc-500 transition-colors hover:text-teal-600"
                          >
                            <Mail className="h-4 w-4" />
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* 4. Core Values / Why Choose StudySphere */}
        <section className="space-y-8">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-teal-600">
              <CheckCircle2 className="h-3.5 w-3.5" /> Our Principles
            </span>
            <h2 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-zinc-950">
              Core Values &amp; Why Choose StudySphere
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((val, idx) => {
              const Icon = VALUE_ICONS[idx % VALUE_ICONS.length] ?? ShieldCheck;
              return (
                <div
                  key={val.title}
                  className="space-y-3 rounded-2xl bg-white p-6 ring-1 ring-zinc-950/10"
                >
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-600">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="font-display text-base font-bold text-zinc-950">{val.title}</h3>
                  <p className="text-sm leading-relaxed text-zinc-600">{val.description}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Bottom CTA Banner */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-zinc-950 p-7 text-white sm:p-9">
          <span className="font-display text-xl font-bold">
            {about?.ctaHeading || 'Ready to Start Your Global Journey?'}
          </span>
          <Link to={about?.ctaButtonLink || '/apply'}>
            <Button className="bg-teal-600 text-white hover:bg-teal-500">
              {about?.ctaButtonText || 'Book Free Consultation'} <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
